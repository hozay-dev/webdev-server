import folderModel from "./Folders/model";
import postModel from "./Posts/model";
import answerModel from "./Answers/model";
import followupModel from "./Followups/model";

const COURSE = "RS101";
const FOLDERS = [
  "hw1", "hw2", "hw3", "hw4", "hw5", "hw6",
  "project", "exam", "logistics", "other", "office_hours",
];
const TONY = "123";
const BRUCE = "234";
const STEVE = "345";
const NATASHA = "456";
const THOR = "567";
const FURY = "678";
const PEPPER = "890";
const EVERYONE = [TONY, BRUCE, STEVE, NATASHA, THOR, FURY, PEPPER];

export default async function seedPazza() {
  await folderModel.deleteMany({});
  await postModel.deleteMany({});
  await answerModel.deleteMany({});
  await followupModel.deleteMany({});

  // only RS101 gets folders here, the other courses make theirs the first time pazza opens
  await folderModel.insertMany(
    FOLDERS.map((name, index) => ({
      _id: COURSE + "-" + name,
      course: COURSE,
      name: name,
      position: index,
    })),
  );
  const folder = (name) => COURSE + "-" + name;

  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const earlierToday = (minutes) => {
    const time = new Date(now.getTime() - minutes * 60000);
    // right after midnight this would land on yesterday
    return time < midnight ? midnight : time;
  };
  const daysAgo = (days, hour, minute) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour, minute);
  const later = (date, minutes) => {
    const time = new Date(date.getTime() + minutes * 60000);
    return time > now ? now : time;
  };
  // monday is 0 and sunday is 6
  const sinceMonday = (now.getDay() + 6) % 7;
  // on a monday or tuesday there is no day left for THIS WEEK so these go to last week
  const thisWeek = (days) => (sinceMonday >= 2 ? Math.min(days, sinceMonday) : days);

  const posts = [
    {
      _id: "P115", type: "NOTE", author: NATASHA, folders: [folder("office_hours")],
      summary: "office hours start at 4 today not 2",
      details: "<p>I have a meeting at 2 so I'm starting at 4 and staying until 6. Same zoom link as always.</p>",
      createdAt: earlierToday(35), viewedBy: [NATASHA, PEPPER],
    },
    {
      _id: "P114", type: "QUESTION", author: BRUCE, folders: [folder("hw5")],
      summary: "render takes like a minute to wake up, is that ok for grading?",
      details: "<p>my server on render goes to sleep after a while and the first request takes forever, like 50 seconds. after that its fine.</p><p>will the graders wait or am i going to lose points for this</p>",
      createdAt: earlierToday(150), viewedBy: [BRUCE, NATASHA, THOR],
    },
    {
      _id: "P113", type: "QUESTION", author: THOR, folders: [folder("hw5")],
      summary: "CORS error only on vercel, works on localhost",
      details: "<p>signin works fine on localhost but on the vercel link the console says blocked by CORS policy. I already set CLIENT_URL on render. do I need to redeploy or something?</p>",
      createdAt: daysAgo(1, 21, 14), viewedBy: [THOR, TONY, PEPPER, STEVE, NATASHA],
    },
    {
      _id: "P112", type: "QUESTION", author: STEVE, folders: [folder("hw4")],
      postTo: "INDIVIDUAL", visibleToInstructors: true,
      summary: "can I get a couple more days on a4",
      details: "<p>I was out sick monday and tuesday and I'm behind on the kambaz part. Can I turn it in friday instead? I can send the doctors note if you need it.</p>",
      createdAt: daysAgo(1, 10, 2), viewedBy: [STEVE, FURY],
    },
    {
      _id: "P111", type: "QUESTION", author: TONY, folders: [folder("hw5"), folder("project")],
      summary: "profile gives 401 right after signin on the deployed one",
      details: "<p>locally the profile page works after I sign in. on the deployed version signin says ok and then profile is 401 right away. the cookies tab in chrome is empty</p>",
      createdAt: daysAgo(thisWeek(2), 23, 41), viewedBy: [TONY, BRUCE, NATASHA, THOR, PEPPER],
    },
    {
      _id: "P110", type: "NOTE", author: FURY, folders: [folder("project")],
      summary: "Final project is due the 12th, no late days",
      details: "<p>Pazza or Quizzes, pick one. It has to be deployed the same way a5 was, I am not running anything on my laptop.</p><p>No late days on this one because grades are due right after.</p>",
      createdAt: daysAgo(thisWeek(3), 9, 30), viewedBy: EVERYONE,
    },
    {
      _id: "P109", type: "QUESTION", author: THOR, folders: [folder("exam"), folder("logistics")],
      summary: "is the exam open book",
      details: "<p>the syllabus says closed book but in class I thought he said we could bring one page of notes. which one is it</p>",
      createdAt: daysAgo(thisWeek(4), 14, 5), viewedBy: [THOR, TONY, BRUCE, STEVE],
    },
    {
      _id: "P108", type: "NOTE", author: NATASHA, folders: [folder("hw3")],
      postTo: "INDIVIDUAL", visibleTo: [TONY],
      summary: "your a3 link is a 404",
      details: "<p>The vercel link you submitted for a3 gives me a 404. Send me the right one by friday and I'll grade it then.</p>",
      createdAt: daysAgo(sinceMonday + 2, 16, 48), viewedBy: [NATASHA, TONY],
    },
    {
      _id: "P107", type: "NOTE", author: PEPPER, folders: [folder("hw4")],
      summary: "a4 grades are out",
      details: "<p>Check canvas. If you think we missed something reply here or come to office hours, please don't email the professor first.</p>",
      createdAt: daysAgo(sinceMonday + 4, 18, 20), viewedBy: EVERYONE,
    },
    {
      _id: "P106", type: "QUESTION", author: BRUCE, folders: [folder("hw4")],
      summary: "redux or zustand for a4?",
      details: "<p>the pdf uses redux but the newer chapter has zustand. does it matter which one we use for kambaz</p>",
      createdAt: daysAgo(sinceMonday + 6, 11, 17), viewedBy: EVERYONE,
    },
    {
      _id: "P105", type: "QUESTION", author: TONY, folders: [folder("hw3")],
      summary: "npm run build fails on vercel but npm run dev works",
      details: "<p>vercel says Type error: Parameter 'e' implicitly has an 'any' type.</p><p>it works fine with npm run dev though??</p>",
      createdAt: daysAgo(sinceMonday + 8, 22, 9), viewedBy: EVERYONE,
    },
    {
      _id: "P104", type: "QUESTION", author: THOR, folders: [folder("hw3")],
      summary: "where does the wd-github link go",
      details: "<p>lab page or kambaz or both? the rubric just says link to github</p>",
      createdAt: daysAgo(sinceMonday + 11, 13, 33), viewedBy: [THOR, STEVE, BRUCE, TONY],
    },
    {
      _id: "P103", type: "NOTE", author: FURY, folders: [folder("logistics")],
      summary: "No class next Tuesday",
      details: "<p>I am at a conference. Watch the recording from last semester instead, the link is on Canvas under Modules.</p>",
      createdAt: daysAgo(sinceMonday + 15, 8, 12), viewedBy: EVERYONE,
    },
    {
      _id: "P102", type: "QUESTION", author: BRUCE, folders: [folder("hw2")],
      summary: "tailwind classes not doing anything",
      details: "<p>added className=\"text-red-600\" to my h2 and nothing changes. bootstrap worked before I switched</p>",
      createdAt: daysAgo(sinceMonday + 19, 19, 55), viewedBy: EVERYONE,
    },
    {
      _id: "P101", type: "QUESTION", author: STEVE, folders: [folder("hw1"), folder("other")],
      summary: "is it ok if my repo isnt called kambaz-next-js",
      details: "<p>mine is called webdev-client because I made it before reading that part. is that a problem for the graders or do I have to rename it</p>",
      createdAt: daysAgo(sinceMonday + 26, 15, 40), viewedBy: EVERYONE,
    },
  ];
  await postModel.insertMany(
    posts.map((post) => ({
      postTo: "CLASS",
      visibleTo: [],
      visibleToInstructors: false,
      ...post,
      course: COURSE,
      updatedAt: post.createdAt,
    })),
  );
  const postedAt = (postId) => posts.find((post) => post._id === postId).createdAt;

  const answers = [
    {
      _id: "PA1", post: "P114", author: NATASHA, section: "INSTRUCTOR",
      html: "<p>That's normal on the free plan, it spins down after 15 minutes. Open your /hello link right before you submit so it's awake. We know about it and we wait.</p>",
      createdAt: later(postedAt("P114"), 25),
    },
    {
      _id: "PA2", post: "P113", author: TONY, section: "STUDENT",
      html: "<p>check that CLIENT_URL doesnt have a slash at the end. mine was the vercel url with a / after .app and it didnt match, took me 2 hours to see it</p>",
      createdAt: later(postedAt("P113"), 18),
    },
    {
      _id: "PA3", post: "P113", author: PEPPER, section: "INSTRUCTOR",
      html: "<p>What Tony said. Also every branch gets its own vercel url, so make sure CLIENT_URL is the one you're actually opening.</p>",
      createdAt: later(postedAt("P113"), 52),
    },
    {
      _id: "PA4", post: "P112", author: FURY, section: "INSTRUCTOR",
      html: "<p>Friday is fine. Email me the note when you get a chance.</p>",
      createdAt: later(postedAt("P112"), 95),
    },
    {
      _id: "PA5", post: "P111", author: BRUCE, section: "STUDENT",
      html: "<p>you need sameSite none and secure true when its not development, and proxy true. its near the end of the chapter, easy to miss</p>",
      createdAt: later(postedAt("P111"), 31),
    },
    {
      _id: "PA6", post: "P106", author: PEPPER, section: "INSTRUCTOR",
      html: "<p>Either one, just don't use both for the same data. Zustand is less typing.</p>",
      createdAt: later(postedAt("P106"), 140),
    },
    {
      _id: "PA7", post: "P105", author: STEVE, section: "STUDENT",
      html: "<p>dev doesnt check types, build does. run npm run build on your laptop before you push and fix whatever it complains about</p>",
      createdAt: later(postedAt("P105"), 44),
    },
    {
      _id: "PA8", post: "P105", author: NATASHA, section: "INSTRUCTOR",
      html: "<p>Yep. Give the parameter a type, for an input it's React.ChangeEvent&lt;HTMLInputElement&gt;.</p>",
      createdAt: later(postedAt("P105"), 600),
    },
    {
      _id: "PA9", post: "P102", author: PEPPER, section: "INSTRUCTOR",
      html: "<p>Did you restart npm run dev after installing it? And check that globals.css has the @import \"tailwindcss\" line at the top.</p>",
      createdAt: later(postedAt("P102"), 75),
    },
  ];
  await answerModel.insertMany(
    answers.map((answer) => ({ ...answer, updatedAt: answer.createdAt })),
  );

  const followups = [
    {
      _id: "PF1", post: "P113", parent: null, author: THOR, resolved: true,
      text: "it was the slash lol. thanks",
      createdAt: later(postedAt("P113"), 70),
    },
    {
      _id: "PF2", post: "P113", parent: "PF1", author: PEPPER,
      text: "Happens to everyone once.",
      createdAt: later(postedAt("P113"), 88),
    },
    {
      _id: "PF3", post: "P111", parent: null, author: TONY,
      text: "did all 3 of those and its still 401",
      createdAt: later(postedAt("P111"), 64),
    },
    {
      _id: "PF4", post: "P111", parent: "PF3", author: NATASHA,
      text: "What is SERVER_ENV on render? If you copied your .env over it still says development and then the cookie settings get skipped.",
      createdAt: later(postedAt("P111"), 560),
    },
    {
      _id: "PF5", post: "P111", parent: "PF4", author: TONY,
      text: "oh. yeah I pasted my whole .env into render. trying it now",
      createdAt: later(postedAt("P111"), 590),
    },
    {
      _id: "PF6", post: "P111", parent: "PF5", author: BRUCE,
      text: "same thing got me, you also have to redeploy after changing it",
      createdAt: later(postedAt("P111"), 640),
    },
    {
      _id: "PF7", post: "P106", parent: null, author: STEVE,
      text: "can we leave the labs in redux and only do kambaz in zustand",
      createdAt: later(postedAt("P106"), 200),
    },
    {
      _id: "PF8", post: "P106", parent: "PF7", author: PEPPER,
      text: "Yes that's fine.",
      createdAt: later(postedAt("P106"), 260),
    },
    {
      _id: "PF9", post: "P107", parent: null, author: TONY,
      text: "I got a 0 on the dashboard part but it works on my vercel link?",
      createdAt: later(postedAt("P107"), 37),
    },
    {
      _id: "PF10", post: "P107", parent: "PF9", author: PEPPER,
      text: "You submitted the link for main and a4 wasn't merged into it. I regraded it from the a4 branch link.",
      createdAt: later(postedAt("P107"), 180),
    },
    {
      _id: "PF11", post: "P107", parent: "PF10", author: TONY,
      text: "thank you!!",
      createdAt: later(postedAt("P107"), 185),
    },
  ];
  await followupModel.insertMany(
    followups.map((followup) => ({
      resolved: false,
      ...followup,
      updatedAt: followup.createdAt,
    })),
  );

  console.log("pazza folders", await folderModel.countDocuments());
  console.log("pazza posts", await postModel.countDocuments());
  console.log("pazza answers", await answerModel.countDocuments());
  console.log("pazza followups", await followupModel.countDocuments());
}
