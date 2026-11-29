import { Layout } from "@/components/Layout";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Comments } from "@/components/Comments";
import beauty from "@/assets/beauty.png";
import hosting from "@/assets/hosting.jpg";
import mlhHero from "@/assets/mlh-hero.png";
import mlh1 from "@/assets/mlh-1.png";
import mlh2 from "@/assets/mlh-2.png";
import mlh3 from "@/assets/mlh-3.png";
import mlh4 from "@/assets/mlh-4.png";
import brokenboxGif from "@/assets/brokenbox/brokenbox.gif";
import brokenboxLightGif from "@/assets/brokenbox/brokenbox-light.gif";

// Images for posts that keep their photos in a per-post folder, keyed by the
// same /src/assets/... path the markdown references.
const folderImages = import.meta.glob<string>("/src/assets/{doors,brokenbox}/*", {
  eager: true,
  import: "default",
});
interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  tags: string[];
  content: string;
  heroImage?: string;
  // Show the hero at its natural aspect ratio, in color, instead of cropped and grayscale.
  heroFit?: "contain";
  // Optional light-mode variant of heroImage; heroImage is then shown only in dark mode.
  heroImageLight?: string;
}

const blogPosts: Record<string, BlogPost> = {
  "5": {
    id: "5",
    title: "I built a box so you can break it",
    date: "2026-11-28",
    readTime: "5 min",
    tags: ["Linux", "SRE", "Side Project", "Open Source"],
    heroImage: brokenboxGif,
    heroImageLight: brokenboxLightGif,
    heroFit: "contain",
    content: `
There is a very specific kind of panic that comes from SSHing into a server and seeing "No space left on device" on a disk that, according to every tool you know, has plenty of space. I've been there. In my two years of SRE work, I learnt that most production incidents aren't exotic. They're usually the same twenty-odd problems wearing different hats. And of course, we can't forget the classic "just restart it" fix, which, annoyingly, often works.

The biggest catch is that you can't really practise them. Nobody hands you a production server and says "go on, break it." And reading a Stack Overflow answer about deleted files still held open by a process is very different from hunting down that process yourself while a web app is quietly falling over.

So I built [brokenbox](https://brokenbox.org).

It's a small command-line tool that boots a fresh Linux VM on your own machine, quietly breaks something inside it, and hands you the keys. You SSH in, figure out what's wrong, fix it, and ask brokenbox to check your work. If you make things worse (you will, I did), you reset it and try again.

## Where it started: SadServers

I'd be lying if I said this idea came out of nowhere. A while back I came across [SadServers](https://sadservers.com), which gives you a broken Linux server in your browser and asks you to fix it. If you haven't tried it, you should. It's genuinely great, and it's the reason I started thinking of troubleshooting as something you can practise rather than something that just happens to you. You can think of it as LeetCode for DevOps, in a way. I stumbled upon it through a LinkedIn post by someone who had flunked their Meta interview for a platform engineering role.

But the more I used it, the more I noticed I wanted a slightly different thing.

- The servers run on AWS EC2 VMs, on a timer. If I got pulled into an assignment halfway through, the session was gone. Or if I was still learning something new and reading through the docs, I'd lose my session.
- I wanted to leave a box broken for days, poke at it whenever I had twenty minutes, and break it worse just to see what happened.

> None of this is a criticism. Running real servers for thousands of strangers costs money (their FAQ mentions they've provisioned close to a million VMs), and timers are how you keep that sustainable. I just wanted the broken box on my own machine.


## Whiteboarding it

![Whiteboarding brokenbox on my iPad](/src/assets/brokenbox/whiteboard.jpg)

Before implementing it, I did what I always try to do: open my iPad (an upgrade from my Muji notebooks) and brain-dump everything I wanted, along with some notes on the technologies I'd need. That's the actual page above. Doing this got me thinking about three questions.

**How do I make a fresh VM fast?** Installing Debian from scratch for every attempt would take forever. So brokenbox downloads a Debian 12 cloud image once and bakes it into a "golden" image with all the tools preinstalled. Every scenario then gets a thin copy-on-write disk on top of it. The first build takes about five minutes. After that, starting a scenario takes seconds.

**How do I hide the answer?** This was the big one. In most scenarios you have sudo. If the script that broke the machine is sitting somewhere on the disk, you can just read it and you're done. So the setup and check scripts never touch the VM's disk at all. They're piped to root over SSH and run straight from memory. Anything the checker needs to know (like the original PID of a process you're not allowed to restart) is stored on the host, not in the VM. After setup, the journal and shell history get wiped too. No peeking.

**How do I let people undo their mistakes?** Right after the machine is broken, brokenbox takes a libvirt snapshot of the disk and the memory. A reset takes you straight back to that freshly broken state. One fun thing I didn't see coming is that restoring a memory snapshot also rewinds the VM's clock, which quietly breaks anything that cares about time. So now every reset also syncs the clock back to the host.

The whole thing is plain Python with no external dependencies, sitting on top of KVM, libvirt and cloud-init. Very boring technology, which is exactly what you want underneath something whose job is to break.

## Where the scenarios come from

I didn't want to make up problems. Invented problems tend to be either too easy or strange puzzles nobody would ever hit in real life. I wanted the ones that real people hit, on real servers, at inconvenient hours.

So I went to where those people go (or maybe used to go): Stack Exchange. Using the official API, I ran 70 searches across Server Fault, Unix & Linux, Ask Ubuntu, Super User and DBA, one for each classic "my server is broken" symptom, sorted by votes. That came back with around 750 questions.

From there I kept only the problems that:

- can be reproduced inside a single Debian VM,
- can be checked automatically from inside that VM,
- and that people actually run into. Votes were a rough measure here. The "could not get lock /var/lib/dpkg" question has over a thousand upvotes, which tells you exactly how many of us have stared at that message.

That left 41 ideas. I've built 15 of them so far, from ghost-space (the disk is full, but nothing is using it) to tls-chain (works in my browser, fails with curl) and zombie-horde (hundreds of undead processes, very seasonal). P.S. Many of these are also problems I ran into myself during on-call rotations. I used to keep a notes page with several tabs of important commands and references. It genuinely helped me, and it was lovely to look back on during my last working day before I left for my master's.

I only took the problem pattern. The story, the app, the names, the setup and the check are all written fresh. Stack Exchange content is licensed CC BY-SA, so every scenario lists the questions that inspired it, with links. Some symptoms are universal (a full disk is a full disk), so a few overlap with ideas on SadServers too. For those, I deliberately picked a different story, root cause and check.

Writing a scenario turned out to be harder than solving one. You have to break something reliably, make sure the break survives a snapshot, and write a checker that can tell a real fix from a lucky workaround. More than once I broke a VM in a way I then couldn't fix myself, which I'm choosing to call research.

## Deploying and Hosting

Once the CLI worked, it needed a home. I built a small landing page, deployed it to Netlify and bought brokenbox.org. If you've read [my post on hosting](https://pavithra.dev/blogs/2), you already know where this is going.

Netlify gave me a green tick: "DNS verification was successful." The site loaded over HTTP. However, over HTTPS, the browser refused to connect. So I did what I'd tell anyone using brokenbox to do which is to stop trusting the dashboard and check what's actually going on. curl showed that Netlify was handing out its own default certificate instead of one for brokenbox.org. "DNS verified" just meant Netlify was allowed to ask for a certificate. It hadn't actually got one yet. dig showed the nameservers were right and nothing was blocking Let's Encrypt. Nothing was broken. It just hadn't happened yet. A good friend told me to just ask "Claudie", but my ego wouldn't let me. AI has already taken enough of my developer and debugging skills (minimal as they are).

The irony isn't lost on me. I built a tool for debugging broken servers, and the first thing that wasn't completely working was its own website. I followed the troubleshooting doc that Netlify pointed me to and tried every step it mentioned, but none of them really worked. Eventually, I just deleted the custom domain and recreated it, and that seemed to fix it, weirdly reminding me of the restart fix. 

## Let's break some things

I built brokenbox because I wanted it, but I'd really love for other people to use it. If you're preparing for SRE or DevOps interviews, learning Linux, or you just enjoy the particular joy of finding the one wrong character in a config file, give it a go. All you need is a Linux machine (sorry, non-Linux users, consider this my propaganda to get you to switch to Linux) with KVM, and the setup is on [GitHub](https://github.com/Pavithra-Rajan/brokenbox).

And please, suggest scenarios. I'm especially after the problem that once ate your whole weekend. You can open an issue describing it, or send a PR. A scenario is just a folder with three files: a short description, a script that breaks things, and a script that checks the fix. There are still 26 ideas on my list, but I'd much rather build yours.

Now go break something. On purpose, this time.

![list all scenarios](/src/assets/brokenbox/bb-list.png)
`
  },
  "4": {
    id: "4",
    title: "When One Door Closes",
    date: "2026-11-18",
    readTime: "7 min",
    tags: ["Conferences", "Women in Tech", "Career", "Personal Growth"],
    heroImage: null,
    content: `
![SWE neon sign at WE'26 in Boston](/src/assets/doors/swe-neon-sign.jpg)

Now, from the title of this article, you might wonder if this is yet another sappy motivational story. Unfortunately, I wish I had a more inspiring story to tell, but I am an unemployed master's student (for now) still trying to find her way.

I wanted to write this as a personal note, something I can come back and read on the harder days. Or perhaps for those who stumbled upon this through my RSS subscribers (which, I believe, currently consists of three good friends), or maybe even LinkedIn. And, hopefully, a recruiter or two.

The last month has been quite eventful. I was in San Francisco for an onsite interview loop, which unfortunately ended in a rejection. But the experience gave me some valuable insights into system design interviews, and I walked away having learned quite a bit. Even if it was just two days, I loved being back in a city where I had spent a quarter of this year during my summer internship. I also got to visit SFMOMA again, where the RM exhibition was on display. It was wonderful. Perhaps that deserves an article of its own.

But coming back to doors closing, I was in San Francisco when I received an email saying that GHC had been cancelled. I was fortunate enough to have received a scholarship from my university that covered the full conference pass, hotel stay, and even flights to LA. Naturally, it was quite disheartening. I had been looking forward to attending the sessions, meeting women in tech, and being part of the community. A couple of hours later, however, my university reached out with another opportunity. There was a conference called WE'26 by SWE happening in Boston the following week, and they wanted to know if I was interested. I didn't think too much about it and simply filled out the details. A week later, everything was booked. Tickets, accommodation, the works. I was going to Boston in two weeks!

Around the same time, LinkedIn was filled with posts discussing the impact of GHC's cancellation, along with various theories about why it happened and what it meant for the larger community. I'll leave those discussions aside because, frankly, we don't know exactly what happened.

## Speaking at BuildHer+ Summit

![Navigating Your First Tech Role panel at the BuildHer+ Summit](/src/assets/doors/buildher-panel.jpeg)

Somewhere in between, I came across a virtual event that caught my attention: the BuildHer+ Summit. I signed up and noticed an opportunity to speak during one of the sessions. I figured, why not? To my surprise, I was selected as a panelist for a topic that really resonated with me: navigating your first tech role. I had a wonderful time talking about my experiences, the challenges and lessons from my first full-time role, transitioning to my master's, and finding myself back in an internship role again. My co-panelists were incredibly accomplished and lovely to speak with. The moderator did a fantastic job bringing our perspectives together, asking thoughtful questions, and adding her own insights along the way. (She also leads recruiting at Palo Alto Networks!)

## WE’26 Conference

The following week, I was off to Boston with a group of 20 students. The hotel was super fancy, and even the conference registration was fun. We collected our IDs on the first day, along with these really cool ribbons to attach to them. Small things, but they made the experience feel special.

![NYU cohort heading to WE'26](/src/assets/doors/nyu-group.jpg)

![Conference badge with ribbons](/src/assets/doors/badge-ribbons.jpeg)

Day 1 was packed with sessions, followed by the career fair in the afternoon. I heard there were around 14,000 attendees in one convention center, predominantly women. The keynote was incredibly empowering. I particularly loved how Elissa spoke with such conviction and how she brought her real-life experiences into the conversation. Her message about how much we really need to change to fit into different spaces, and the importance of finding our own voices, felt both reassuring and achievable.

![Welcome to WE'26 keynote screen](/src/assets/doors/welcome-we26.jpg)

I also attended two Amazon sessions. One was about navigating different career paths within Amazon, while the other, which quickly became a favourite, was a panel on Responsible AI. This was especially interesting given that Responsible AI is also a course I'm taking this semester. A few takeaways stuck with me throughout the day. One of the biggest was simply: DON'T STRESS. This was emphasised more than once, and perhaps it was something I needed to hear. Having a support system and finding mentors isn't something that needs to follow a fixed timeline. These relationships can develop throughout your career. I also loved the Ford session, which touched on how simply introducing AI into an existing process doesn't automatically make it better. The emphasis was on incremental building and making thoughtful improvements rather than adding technology for the sake of it. A pretty important reminder, especially in the current AI landscape.

Then came the career fair. It was overwhelming, to say the least. I am fairly certain I saw at least 2,000 people while descending the escalator, and everyone seemed so prepared. Despite all the sessions on imposter syndrome, I could feel it creeping in. I spoke to representatives from around 13 companies that day. Some queues were longer than others, but I think the longest I waited was about 20 minutes. I managed to have some genuinely meaningful conversations, and even where the conversations were shorter, I made an effort to connect. But constantly delivering an elevator pitch, introducing myself, and trying to make each interaction count was exhausting. At the same time, I couldn't help thinking about the people representing these companies. Imagine having to speak to hundreds of candidates, one after another, and make each conversation count.

![At the career fair in front of the sponsor wall](/src/assets/doors/career-fair-sponsor-wall.png)

Day 2 felt much better. I think I was more prepared, a little more comfortable, and less overwhelmed by the sheer scale of everything. I attended a few more sessions before heading back to the career fair. One that stood out was about building a more inclusive world and the curb-cut effect which is designing for accessibility often ends up benefiting everyone. I also volunteered at the NYU booth for an hour. It was great getting to speak with people interested in NYU and its courses, and sharing a little about my own experience.

After all that, I made my way to Snowport. It was pouring, I was completely drenched, but I managed to get some really good ramen in the rain. Honestly, a pretty good way to end the day. Oh, and somewhere in those two days, I also managed to accumulate an unreasonable amount of conference merchandise.

![A rainy afternoon in Boston](/src/assets/doors/boston-rain.jpg)

![An unreasonable amount of conference merch](/src/assets/doors/conference-merch.jpg)

## Back to NYC: Next Gen Girls: Tech Summit

Coming back from Boston meant being immediately greeted by a mountain of assignments. The conference had to make way for coursework, deadlines, and the usual master's student chaos. That same week, I also attended the Next Gen Girl Summit. It was lovely meeting more people, having conversations, and even getting to meet one of the speakers from GHC. We had a nice conversation about the cancellation and the conference community. I started the event with a good matcha and left with some great conversations and new connections.

Looking back, it is interesting how much happened in such a short span of time, all of it stemming from one unexpected email. I started the month with an interview rejection and the disappointment of a conference I had been looking forward to being cancelled. Neither was particularly pleasant at the time. But in their place came new experiences, conversations, opportunities to share my own story, and the chance to meet so many wonderful women.

I don't think every closed door necessarily leads to something better, and I don't want to turn every disappointment into a motivational lesson. Sometimes a rejection is just a rejection, and sometimes things don't work out. That's part of it. But this month reminded me that there are still so many things happening around us, sometimes in places we weren't even looking. There are communities to find, conversations to have, people to learn from, and opportunities we might never have considered otherwise.
`
  },
  "2": {
    id: "2",
    title: "How can your localhost:8080 grow up and move out?",
    date: "2026-01-10",
    readTime: "7 min",
    tags: ["Hosting", "Deployment", "DNS"],
    heroImage: hosting,
    content: `
Hosting and deployment sound scary in the same way “filing taxes” and “emotional availability” sound scary. You know they're important, but you'd really like to avoid them for as long as possible. Your app runs perfectly on localhost:8080. It responds instantly. No bugs. No downtime. Life is good. So why on earth do you need to put it “on the internet” where strangers, browsers, DNS servers, and certificate authorities can all mess with it?

I ran into this exact panic in my sophomore year of undergrad when I volunteered to build a website for the Literary and Debating Club at NITC. The site worked. But my seniors couldn't see it. My fellow clubmates couldn't test it. My laptop was the single point of failure. If I shut down my laptop, it's over. That's when I discovered the rabbit hole called hosting and deployment.

Before the [ngrok](https://www.sitepoint.com/use-ngrok-test-local-site/) fans jump me: yes, I know. But I didn't know back then. And honestly, that ignorance forced me to understand the real thing.

So this article is for the sophomore-me, and maybe for you, if you've ever wondered:

> What is hosting? What is deployment? Why does everyone talk about Netlify, DNS, SSL, and why is nothing ever working the first time?

Let's break it down.

## Hosting vs Deployment 
> Think of your web app like a person. Hosting is the apartment. Deployment is moving your furniture into it and turning on the electricity.

Hosting is the computer (server) on the internet that will run your app (CPU, memory, disk, IP address, networking, uptime, etc.) Deployment is the process of sending your code there, building it, starting it, keeping it running and making it reachable.

You can host something without deploying anything (empty server). You can deploy something without understanding hosting (thanks to Netlify, Heroku, Vercel, etc.). But under the hood, both always co-exist.

## My First Taste: Netlify and Static Websites

In my pre-GPT era with StackOverflow ([RIP](https://eu.36kr.com/en/p/3626348635554823), you deserve the world) and Reddit ([r/webdev](https://www.reddit.com/r/webdev/), [r/webhosting](https://www.reddit.com/r/webhosting/)), Netlify kept popping up. So I tried it. If I had to explain what Netlify does in one sentence, it would be this:

> Give me your GitHub repo and I'll handle the servers, builds, CDN, HTTPS, and magic.

I connected the GitHub repo, set it to auto-build on every push to main, and boom:

[lnd-nitc.netlify.app](https://lnd-nitc.netlify.app) was live. The site was actually live on the internet! That single moment introduced me to three terms I didn't understand back then:

> DNS, CDN and SSL certificates. 

At the time they sounded like Pokémon (thanks to a good friend of mine who explained this to me as well). 
## Domains: Turning Ugly URLs into Human Names

[lnd-nitc.netlify.app](https://lnd-nitc.netlify.app) is fine.
[lndnitc.org](https://lndnitc.org) is better.

So I went domain shopping. I checked out GoDaddy, Namecheap, Google Domains (this was before Squarespace absorbed it). After a few Reddit threads and a budget check (₹860 + GST from club funds), I bought the domain from Google Domains.

Now comes the fun part. 
> “How do I make my domain point to Netlify?” This is where DNS enters the story.

## DNS: The Internet's Phone Book

When someone types lndnitc.org, their computer asks: “Hey DNS, what IP address is this?”

To which DNS responds: “It's actually 104.198.14.52” (or some other Netlify load balancer). Your browser then connects to that IP and gets your website. To make this work, I had to configure: A Records, CNAMEs, point the domain directly to an IP address.

## SSL: Why the Lock Icon Exists

Without SSL, your site loads as http://lndnitc.org. With SSL, it would be https://lndnitc.org.


That little lock icon and the additional “s” means that traffic is encrypted and browsers trust the site. Essentially, Chrome doesn't scream “THIS SITE IS DANGEROUS”. The lock certainly means a lot more in terms of security and networking but this is essentially the gist.

Netlify automatically issues certificates using [Let's Encrypt](https://letsencrypt.org/), but only after DNS is correctly configured. This is why things sometimes work… but not securely… for a few hours.

This taught me my first painful lesson:

> DNS is slow. Caches exist. Browsers lie.

So I learned to use: dig, nslookup, traceroute, wget to check reality instead of just vibes.

## Subdomains: bookclub.lndnitc.org

A few months later, I ended up developing a website for one of our club ventures, “The bookclub” [[bookclub.lndnitc.org]](https://bookclub.lndnitc.org). This is when I learnt about subdomains and co-domains. I ended up hosting this new website as a subdomain. Essentially, subdomains are like folders in the internet's filing cabinet. 

## Backend Hosting: Heroku and Real Servers

In my junior year, one of my good friends in the club , [Joel Mathew](https://www.linkedin.com/in/joelmathewc/) developed Covilink, a full-stack app with a frontend, backend, and a database. Netlify handled the frontend beautifully. But sadly, APIs don't live on vibes and HTML, they need a server that keeps running.

That's where I met Heroku (again, thanks to reddit) Heroku gives you a Linux server, a public URL, a way to deploy code and a database.

I deployed the backend there and added some DNS records. As one would expect from someone who went with vibes in this process, I promptly broke everything while editing DNS.

Nothing resolved. Nothing loaded. Panic. I did eventually figure the issue out but it did take me 2 days, a bunch of stackoverflow pages, heroku and google domains documentation to restore things. 

## Professional Reality: On-Prem and Cloud

At D. E. Shaw, I learned what Netlify and Heroku hide. Racks of servers, load balancers, reverse proxies, firewalls, blue-green deployments and most importantly observability and monitoring. In the two years, I learnt a lot of intricacies related to on-prem application deployment, releases and most importantly debugging issues post that. 

Then at NYU, I enrolled in the cloud computing course in my first semester where I was exposed to S3 for static hosting, CloudFront as CDN, API Gateway + Lambda for backends. 

Same ideas. Just more knobs.

## The 2026 Plot Twist: Squarespace + Netlify

Fast-forward to last week, I decided to revive my portfolio (which, you are currently on) after four years. Google Domains had quietly shapeshifted into Squarespace. Netlify had redesigned its UI. My mental model, however, was still stuck in 2021.

The symptom was deceptively simple. www.pavithra.dev worked but pavithra.dev did not resolve. Which is sort of like being searchable on LinkedIn by your handle, but completely invisible when someone types your actual name.

After a full day of going through Netlify documentation, personal rants with ChatGPT, and my own poor life choices, I finally found the bug. I had forgotten to add Netlify's load balancer IP on Squarespace and I hadn't pointed the domain's nameservers to Netlify. A random YouTube video with 60 views, uploaded a month ago by a hero with zero SEO, saved me.

A few hours later, the TLS certificate was issued, HTTPS lit up, and the internet finally agreed that pavithra.dev was, in fact, my website.

## The Real Lesson

Hosting and deployment are like learning to drive:

You can use Uber (Netlify, Vercel, Heroku) or you can drive stick (AWS, bare metal, Kubernetes), but either way, you must understand:

> DNS, HTTPS, servers, how the internet finds your app

Because if you don't, one day you will break DNS and take your entire application offline.

If this helped you even half as much as those 2-minute YouTube videos helped me, I'm happy.

Now go deploy your app. localhost deserves to see the world. 

`
  },
  "1": {
    id: "1",
    title: "Beauty lies in the AI of the beholder",
    date: "2020-07-27",
    readTime: "6 min",
    tags: ["Machine Learning", "Deep Learning", "Python"],
    heroImage: beauty,
    content: `
Well, well, well. Looks like we've reached a new level of society's obsession with rating our looks. Now, not only do we have to deal with humans judging us, but machines too! Machine learning, or ML for the uninitiated, is everywhere we turn. From Google search results to personalized music playlists on Spotify, and even the shows recommended to us on Netflix and Amazon Prime, all of it is credited to ML. We're drowning in a sea of data, and if we don't analyze it, it's just useless information.

But wait, there's more! Deep learning is a fancy subset of ML that's inspired by our brains. It's all about neurons and layers, and moving data from one to the other with weighted channels and biases. Basically, it's like playing a game of telephone with your data, except there's no room for misinterpretation. Google Assistant and Alexa are two popular examples of deep learning in action.
 
Now, let's talk about something that I have been working over a month. This was inspired from a conversation that I had with one of my friends. He asked me whether it would be possible for computers to rate beauty. Who knew that couple of months later I would end up doing that. I decided to use the Chicago Face dataset to create not one, but two models, a machine learning model and a deep learning model with convolutional neural networks and transfer learning using the VGG dataset. The Chicago Face dataset has images of 597 men and women, complete with facial proportions and an attractiveness score. So, I decided to use it to rate myself. Yup, I went there.

My regression-based machine learning model rates my face based on the dimensions of different parts of my face. Pretty insane, right? The second model is even crazier. It rates us based purely on our images by utilizing the biases of the VGG Face dataset. So, all you have to do is load an image and let the machine do the rest. Simple, huh? Well, not really.

After all that work, I have come to the realization that it's much easier for society to rate us. They can do it faster and from a distance, without needing high-resolution images. And as for my rating? Well, let's just say the machine gave me a 3.12 out of 7.00. Not great, but not the worst either. The highest score in the dataset was a 5.47 out of 7.00, so there's always room for improvement.

But let's be real here, the whole model is just perpetuating stereotypes. Each person in the dataset was rated based on society's definition of beauty, which we've all been force-fed through generations of advertisements and media. It's no wonder even a machine can learn these stereotypes with ease. So, the next time you feel the need to rate someone's looks, just remember: you're perpetuating societal stereotypes that we've all been brainwashed into believing. 

The project can be viewed [here](https://github.com/Pavithra-Rajan/Beauty-Predictor). Additional information has been added to the repository.
`
  },
  "3": {
    id: "3",
    title: "How I Became an MLH Fellow?",
    date: "2026-06-01",
    readTime: "5 min",
    tags: ["Career", "Fellowship", "Interview", "Personal Growth"],
    heroImage: null,
    content: `
![MLH Fellowship](/src/assets/mlh-hero.png)

It was a Tuesday afternoon during the second week of my summer internship when I heard the familiar ping of a new email notification.

Naturally, I assumed it was another rejection.

At that point, I had applied to nearly 400 summer internships. Rejection emails had become such a regular part of my inbox that I could almost predict their wording before opening them.

But this email was different.

The subject line read:

**"Congratulations! You're Going to Be an MLH Fellow."**

I stared at it for a few seconds before opening it because, frankly, I was convinced there had been a mistake.

## Finding the Fellowship

I first came across the MLH Fellowship sometime in March while scrolling through LinkedIn. Lately, LinkedIn has somehow taken over as my primary doomscrolling platform. Instead of reels, I find myself endlessly scrolling through internship announcements, startup funding rounds, and posts from people achieving things that make me question whether I'm even in the same field. If anything, it has become a very effective way of amplifying the imposter syndrome I was already carrying around.

While scrolling, I found the MLH Fellowship page and started reading about the different tracks. The Production Engineering track immediately caught my attention. Having spent over two years working in SRE and infrastructure, along with contributing to and working extensively with open-source observability tools, it felt like the track where I had the most context and could genuinely contribute.

Then, naturally, I made the mistake of reading more about it.

I went through Medium articles, YouTube videos, Reddit threads, and LinkedIn posts discussing acceptance rates, how competitive the fellowship was, and how prestigious it had become.

As expected, this did not boost my confidence.

If anything, it made me question why I was even applying.

But there was a small part of me that thought:

> "Well, the rejection email is free anyway."

So I applied.

![MLH Fellowship Application](/src/assets/mlh-4.png)

## The Application


The application wasn't something I completed in one sitting.

I started it and finished it over the next two days, mostly because I wanted to think carefully about the essay questions.

Two questions stood out to me:

* Why do you want to be an MLH Fellow?
* What diverse perspective would you bring to the program?

I've always believed that stories are more memorable than lists of achievements, so instead of writing generic responses, I tried to answer both through personal experiences and narratives.

Once I was reasonably happy with my answers, I submitted them.

One thing I appreciated was the explicit instruction not to use AI-generated responses. I took that seriously and wrote everything myself.

Then I forgot about it.

## The Interview Email

Two months later, an email arrived saying that my application had been shortlisted and that I needed to schedule an interview.

The interview would cover both technical and personal aspects, and notably, there would be no coding questions. Instead, the focus would be on discussing the project I had submitted with my application.

There was only one problem.

I had absolutely no memory of which project I had submitted.

This was, admittedly, not ideal.

After a brief moment of panic, I made an educated guess about which project it probably was and started preparing.

Now, if you're reading this hoping for interview advice, this is probably where I should tell you to spend weeks preparing.

Unfortunately, that would make me a hypocrite.

At the time, final project submissions, end-semester exams, and on-campus work had all decided to arrive simultaneously.

By the time the interview came around, I effectively had one day to prepare.

Half of that day was spent at the Laundromat because I had somehow gone three weeks without doing laundry.

![MLH Essay Writing](/src/assets/mlh-3.png)

## Preparing for the Interview

Most of my preparation came from reading articles written by previous fellows and identifying common themes in their interviews.

The questions I focused on included:

* What inspired you to build your project?
* Why did you choose the technologies you used?
* If you were rebuilding it today, what would you do differently?
* What did you learn from working on a team?
* What is a challenge or fear you've overcome in previous team settings?
* How do you communicate with others?
* Why do you want to be an MLH Fellow?

I would also strongly recommend revisiting your codebase.

The interviewer can ask questions about virtually any part of it.

Good luck if you're a pure vibe coder.

I had outsourced parts of my frontend work to AI several months earlier and had to spend some time figuring out what exactly it had generated and why. That meant relearning enough React to confidently explain what was happening when the interviewer inevitably asked about it.

## The Interview

Fortunately, the interview ended up being much more conversational than intimidating. My interviewer was incredibly friendly, which made it easier to settle into a natural discussion rather than feeling like I was being interrogated.

The conversation covered many of the topics I had prepared for, but it also went deeper into the technical details of my architecture.

We discussed AWS, infrastructure decisions, trade-offs, and why certain design choices had been made. What I appreciated most was that the questions weren't designed to prove that I was wrong. They were designed to understand how I think.

One thing I want to emphasize is that I didn't memorize answers. I simply thought about the key points I wanted to cover. That made it easier to speak naturally and adapt to follow-up questions.

If I had to summarize my biggest takeaway from the interview process, it would be this:

**Be calm and be genuine.**

People can tell when you're trying to deliver a perfectly rehearsed answer. A thoughtful, honest response usually lands better than a polished script.

![Interview Preparation](/src/assets/mlh-2.png)

## A Few Practical Tips

A few practical observations that might help future applicants:

* Make sure your internet, audio, and video setup are reliable.
* Know your project inside and out.
* Be prepared to explain architectural decisions and trade-offs.
* Have a GitHub repository that reflects your development process rather than a single giant commit.
* Write a clear README.
* Understand why you built what you built.

I also noticed that many people online emphasized the importance of having a GitHub profile that demonstrates consistent work over time. Looking back, I think they're right.

A clean repository with meaningful commits tells a much better story than a perfect project uploaded all at once.

## Final Thoughts

When I submitted my application, I genuinely didn't expect much.

I was just another student sending out applications and hoping that one of them would work out. A few months later, I found myself interviewing for a program I had originally assumed was out of reach. The entire process, from writing the essays to interviewing, was a genuinely positive experience.

So if you're considering applying, I'd encourage you to do it.

> Don't let acceptance rates, prestige, or other people's accomplishments convince you not to try.

Worst case, you get another rejection email.

Trust me, after 400 internship applications, those become surprisingly easy to handle.

Best case?

> You get a random email on a Tuesday afternoon that makes you ridiculously happy and reduces your imposter syndrome by at least a notch.

![MLH Interview Success](/src/assets/mlh-1.png)
## References

- [@alidoggaz | Medium | The MLH Fellowship: Ultimate Guide](https://medium.com/@alidoggaz/getting-accepted-in-the-mlh-fellowship-the-ultimate-guide-3deece4feda2)
- [@KavishaMathur | Medium | My Experience in MLH](https://medium.com/@KavishaMathur/my-experience-in-mlh-135eaf5ab971)
- [MLH Fellowship Official Site](https://fellowship.mlh.com/)

`
  },
};


function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export default function BlogPost() {
  const { id } = useParams<{ id: string }>();
  const post = id ? blogPosts[id] : null;

  if (!post) {
    return (
      <Layout>
        <div className="max-w-2xl py-12">
          <p className="text-muted-foreground font-mono">Post not found.</p>
          <Link to="/blogs" className="text-foreground underline underline-offset-4 mt-4 inline-block">
            ← Back to blogs
          </Link>
        </div>
      </Layout>
    );
  }

  const heroClass = post.heroFit === "contain"
    ? "w-full h-auto border border-border"
    : "w-full h-64 md:h-80 object-cover grayscale border border-border";

  return (
    <Layout>
      <article className="max-w-2xl">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 font-mono text-sm opacity-0 animate-fade-in-up"
          style={{ animationFillMode: 'forwards' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to blogs
        </Link>

        <header className="mb-8 opacity-0 animate-fade-in-up" style={{ animationFillMode: 'forwards', animationDelay: '50ms' }}>
          <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4 font-mono">
            <time>{formatDate(post.date)}</time>
            <span className="text-border">•</span>
            <span>{post.readTime} read</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-mono font-medium mb-4 leading-tight">
            {post.title}
          </h1>

          <p className="text-muted-foreground text-lg leading-relaxed">
            {post.excerpt}
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono px-2 py-1 bg-muted text-muted-foreground rounded-sm"
              >
                #{tag}
              </span>
            ))}
          </div>
        </header>

        {post.heroImage && (
          <div className="mb-8 opacity-0 animate-fade-in-up" style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
            {post.heroImageLight && (
              <img
                src={post.heroImageLight}
                alt={post.title}
                className={`dark:hidden ${heroClass}`}
              />
            )}
            <img
              src={post.heroImage}
              alt={post.title}
              className={`${post.heroImageLight ? "hidden dark:block " : ""}${heroClass}`}
            />
          </div>
        )}

        <div
          className="prose-typewriter opacity-0 animate-fade-in-up"
          style={{ animationFillMode: 'forwards', animationDelay: '150ms' }}
        >
          {post.content.split('\n').map((line, index) => {
            // Handle code blocks
            if (line.trim().startsWith('```')) {
              return null; // Skip markers
            }

            // Handle headers
            if (line.startsWith('## ')) {
              return (
                <h2 key={index} className="text-xl font-mono font-medium mt-8 mb-4">
                  {line.replace('## ', '')}
                </h2>
              );
            }
            if (line.startsWith('### ')) {
              return (
                <h3 key={index} className="text-lg font-mono font-medium mt-6 mb-3">
                  {line.replace('### ', '')}
                </h3>
              );
            }

            // Handle blockquotes
            if (line.startsWith('> ')) {
              return (
                <blockquote key={index} className="border-l-2 border-border pl-4 my-4 text-muted-foreground italic">
                  {line.replace('> ', '')}
                </blockquote>
              );
            }

            // Handle list items
            if (line.trim().startsWith('- ')) {
              const content = line.replace(/^[\s]*- /, '');
              const parts = content.split(/(\[.*?\]\(.*?\))/g);
              return (
                <li key={index} className="ml-4 text-foreground/90 mb-1">
                  {parts.map((part, i) => {
                    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
                    if (linkMatch) {
                      const [, text, href] = linkMatch;
                      return (
                        <a
                          key={i}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-4 hover:text-foreground transition-colors"
                        >
                          {text}
                        </a>
                      );
                    }
                    return part;
                  })}
                </li>
              );
            }
            const orderedMatch = line.trim().match(/^(\d+)\. /);
            if (orderedMatch) {
              const content = line.replace(/^[\s]*\d+\. /, '');
              const parts = content.split(/(\[.*?\]\(.*?\))/g);
              // The markers are printed rather than left to list-style, since
              // these items are loose <li>s with no <ol> to count them.
              return (
                <li key={index} className="ml-4 mb-1 flex gap-2 text-foreground/90 list-none">
                  <span className="shrink-0">{orderedMatch[1]}.</span>
                  <span>
                  {parts.map((part, i) => {
                    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
                    if (linkMatch) {
                      const [, text, href] = linkMatch;
                      return (
                        <a
                          key={i}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-4 hover:text-foreground transition-colors"
                        >
                          {text}
                        </a>
                      );
                    }
                    return part;
                  })}
                  </span>
                </li>
              );
            }

            // Handle horizontal rules
            if (line.trim() === '---') {
              return <hr key={index} className="my-8 border-border" />;
            }

            // Handle images
            const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
            if (imageMatch) {
              const [, alt, src] = imageMatch;
              const imageMap: Record<string, string> = {
                '/src/assets/mlh-hero.png': mlhHero,
                '/src/assets/mlh-1.png': mlh1,
                '/src/assets/mlh-2.png': mlh2,
                '/src/assets/mlh-3.png': mlh3,
                '/src/assets/mlh-4.png': mlh4,
                ...folderImages,
              };
              const imageSrc = imageMap[src] || src;
              return (
                <img
                  key={index}
                  src={imageSrc}
                  alt={alt}
                  className="w-full h-auto my-6 border border-border rounded-sm"
                />
              );
            }

            // Handle inline code
            if (line.includes('`') && !line.startsWith('```')) {
              const parts = line.split(/(`[^`]+`)/);
              return (
                <p key={index} className="text-foreground/90 leading-relaxed mb-4">
                  {parts.map((part, i) =>
                    part.startsWith('`') ? (
                      <code key={i} className="bg-muted px-1.5 py-0.5 text-sm font-mono rounded-sm">
                        {part.slice(1, -1)}
                      </code>
                    ) : part
                  )}
                </p>
              );
            }

            // Handle paragraphs with links and bold text
            if (line.trim() && !line.trim().startsWith('```')) {
            const parts = line.split(/(\[.*?\]\(.*?\))/g);

            return (
                <p key={index} className="text-foreground/90 leading-relaxed mb-4">
                {parts.map((part, i) => {
                    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
                    if (linkMatch) {
                    const [, text, href] = linkMatch;
                    return (
                        <a
                        key={i}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:text-foreground transition-colors"
                        >
                        {text}
                        </a>
                    );
                    }
                    // Handle bold text
                    const boldParts = part.split(/(\*\*.*?\*\*)/g);
                    return boldParts.map((boldPart, j) => {
                      if (boldPart.startsWith('**') && boldPart.endsWith('**')) {
                        return (
                          <strong key={`${i}-${j}`} className="font-semibold">
                            {boldPart.slice(2, -2)}
                          </strong>
                        );
                      }
                      return boldPart;
                    });
                })}
                </p>
            );
            }

            return null;
          })}
        </div>

        <footer className="mt-12 pt-8 border-t border-border opacity-0 animate-fade-in-up" style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>
          <p className="text-sm text-muted-foreground font-mono">
            // End of transmission
          </p>
        </footer>

        <Comments />
      </article>
    </Layout>
  );
}
