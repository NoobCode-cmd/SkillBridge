export async function seed({ account, skills, projects, matches }) {
  const names = [
    "React",
    "Node.js",
    "UI/UX Design",
    "Graphic Design",
    "Figma",
    "Photography",
    "Photo Editing",
    "Video Editing",
    "Animation",
    "Sound Design",
    "Python",
    "Writing",
    "Illustration",
  ];
  await skills.insertMany(names.map((name, i) => ({ _id: String(i), name })));
  const create = (name, id, role = "student", tags = [], verified = true) =>
    account(
      {
        name,
        email: id + "@campus.test",
        password: "Campus123!",
        role,
        skills: tags.map((i) => ({
          id: String(i),
          level: i % 2 ? "Intermediate" : "Advanced",
        })),
      },
      verified,
    );
  await create("Campus Admin", "admin", "admin");
  const student = await create(
    "Nethmi Perera",
    "student",
    "student",
    [0, 1, 2, 3, 4, 5, 7],
  );
  const other = await create("Ravi Silva", "ravi", "student", [0, 1, 10]);
  await create("Anjali Fernando", "anjali", "student", [0, 4, 6, 8]);
  await create("Malith Dias", "malith", "student", [11], false);
  await create("Nature Society", "nature", "club", [], false);
  const clubs = await Promise.all(
    [
      "Computing Society",
      "Design Collective",
      "Photography Club",
      "Film Society",
      "Music Society",
      "Astronomy Club",
    ].map((n, i) => create(n, i ? "club" + i : "club", "club")),
  );
  const rows = [
    [
      "Hackathon Website",
      "code",
      [0, 1, 2],
      12,
      "Build the registration and team pages for our annual campus hackathon. Work with two developers and a designer over four weeks.",
    ],
    [
      "UniFest Visual Identity",
      "design",
      [3, 4, 12],
      8,
      "Develop a playful visual identity for UniFest. Create the poster, social assets and a set of illustrated badges with our creative team.",
    ],
    [
      "Campus Photo Walk",
      "camera",
      [5, 6],
      5,
      "Capture campus life on a Saturday morning walk. Help curate and edit a collection for the student gallery.",
    ],
    [
      "Freshers’ Week Aftermovie",
      "film",
      [7, 8],
      15,
      "Cut together a two-minute film from orientation week and add motion titles for our screening.",
    ],
    [
      "Unplugged Sessions",
      "sound",
      [9, 7],
      10,
      "Record live acoustic sets and mix the tracks for the campus radio channel.",
    ],
    [
      "Night Sky Explorer",
      "planet",
      [10, 0],
      18,
      "Create an interactive star map for the observatory open night. Connect our Python data feed to a responsive web interface.",
    ],
    [
      "Alumni Network Portal",
      "code",
      [0, 1],
      20,
      "Help maintain an alumni directory and design the new mentorship sign-up flow.",
    ],
    [
      "Student Magazine",
      "design",
      [11, 3],
      6,
      "Design a double-page feature and write short interviews for our next print edition.",
    ],
    [
      "Sports Day Coverage",
      "camera",
      [5, 7],
      25,
      "Join the media desk for track and field day. Capture highlights and prepare a short recap.",
    ],
  ];
  await projects.insertMany(
    rows.map(([title, art, tags, days, description], i) => ({
      _id: String(i),
      owner: clubs[i % 6]._id,
      title,
      art,
      tags: tags.map(String),
      deadline: new Date(Date.now() + days * 86400000)
        .toISOString()
        .slice(0, 10),
      description,
      created: Date.now() - 1000 * i,
    })),
  );
  await matches.insertMany([
    {
      _id: "a",
      project: "6",
      student: student._id,
      kind: "Invitation",
      status: "Pending",
    },
    {
      _id: "b",
      project: "0",
      student: other._id,
      kind: "Application",
      status: "Pending",
    },
  ]);
}
