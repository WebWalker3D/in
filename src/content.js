// Copyright (c) 2026 Blaine Bouvier. Licensed under CPAL-1.0.
// Each card is a complete, authored thought. Tone and effort are variations of
// that thought, never independently shuffled sentence fragments.

export const PATHS = Object.freeze([
  { id: 'begin', label: 'Begin something', description: 'Find a first step you can actually take.', icon: 'door' },
  { id: 'speak', label: 'Use my voice', description: 'Make room for what you have to say.', icon: 'voice' },
  { id: 'create', label: 'Make something', description: 'Give an imperfect idea a place to exist.', icon: 'spark' },
  { id: 'recover', label: 'Begin again', description: 'Find your footing after a difficult moment.', icon: 'wave' },
  { id: 'belong', label: 'Feel like myself', description: 'Connect without shrinking who you are.', icon: 'flower' },
  { id: 'uncertain', label: 'Trust a next step', description: 'Move gently through what you do not know.', icon: 'orbit' },
].map(Object.freeze));

export const TONES = Object.freeze(['gentle', 'grounded', 'bold']);
export const ENERGIES = Object.freeze(['tiny', 'small', 'brave']);

// Arguments: identity, path, title, world, [gentle, grounded, bold] wording,
// perspective, [tiny, small, brave] actions, reflection. Each action is
// [label, concrete instructions, approximate minutes].
function card(id, path, title, world, lines, perspective, actions, reflection) {
  const variants = Object.freeze(Object.fromEntries(TONES.map((tone, i) => [tone, lines[i]])));
  const steps = Object.freeze(Object.fromEntries(ENERGIES.map((energy, i) => [energy,
    Object.freeze({ label: actions[i][0], detail: actions[i][1], minutes: actions[i][2] }),
  ])));
  return Object.freeze({ id, path, title, world, line: lines[0], variants, perspective, actions: steps, reflection });
}

export const SPARKS = Object.freeze([
  // BEGIN — reduce the distance between intention and one observable action.
  card('begin-01', 'begin', 'A door in the sky', 'orbit', [
    'You do not have to feel ready to make a very small beginning.',
    'Readiness can grow while you work. Choose a beginning small enough to test.',
    'Let ready catch up. Give the first two minutes a chance.',
  ], 'Imagine a doorway floating just above the ground. You only need to reach its handle today. The whole staircase can wait.', [
    ['Find the handle', 'Name the smallest visible first step. Make it specific: open the document, find the number, or put the tool on the table.', 1],
    ['Open the door', 'Set a two-minute timer and do that first step. Stopping when it rings is allowed.', 2],
    ['Cross the threshold', 'Give the first step five minutes, then write down what became easier or clearer once you started.', 5],
  ], 'What did starting teach you that thinking about starting could not?'),
  card('begin-02', 'begin', 'The pocket-sized mountain', 'bloom', [
    'You are allowed to make the task smaller without making yourself smaller.',
    'A smaller task is easier to start and easier to learn from.',
    'Shrink the mountain. Keep the direction.',
  ], 'A mountain that fits in your pocket is still a mountain. Reducing the size of a promise can make it possible to keep.', [
    ['Take off one layer', 'Write your task, then cross out every part that is not needed for a first attempt.', 1],
    ['Make a pocket version', 'Choose a version that takes three minutes. Write one sentence, arrange one item, or answer one question.', 3],
    ['Try the small version', 'Complete a five-minute version and note exactly what exists now that did not exist before.', 5],
  ], 'Which part was essential, and which part could wait?'),
  card('begin-03', 'begin', 'The imperfect bridge', 'tide', [
    'Your first attempt only needs to give you somewhere to stand.',
    'A rough attempt provides information that an untouched idea cannot.',
    'Build the first plank. You can improve a bridge you have begun.',
  ], 'A bridge does not arrive all at once. One useful plank can connect you to the next useful question.', [
    ['Place one plank', 'Write a deliberately rough first sentence, sketch, or outline. Label it “first attempt.”', 1],
    ['Try its weight', 'Spend three minutes making a rough version. Circle one part that could become useful.', 3],
    ['Build a little farther', 'Make a rough five-minute version, then improve just one part. Keep the original so you can see the difference.', 5],
  ], 'What did the rough version make possible?'),
  card('begin-04', 'begin', 'A map that unfolds', 'orbit', [
    'It is okay if you can only see the next few steps.',
    'A first experiment can reveal the information needed for a better plan.',
    'You do not need the entire map to test the next turn.',
  ], 'This map draws itself as you walk. For now, separate what you need before beginning from what you can discover along the way.', [
    ['Mark your location', 'Write one thing you already know and one thing you need to find out.', 1],
    ['Draw one turn', 'Choose a low-stakes action that would answer that question. Write what result you would look for.', 3],
    ['Scout the next turn', 'Spend up to ten minutes on that small experiment. Record what you learned, including what remains unclear.', 10],
  ], 'What information would make your next decision easier?'),
  card('begin-05', 'begin', 'The quiet ignition', 'bloom', [
    'A quiet start still counts as a start.',
    'You can act without announcing a goal or proving your commitment.',
    'Skip the grand entrance. Start where your hands are.',
  ], 'Some stars switch on without an audience. You can let a new effort be private while it finds its shape.', [
    ['Clear a small space', 'Put one thing you need for the task within reach.', 1],
    ['Make a private start', 'Spend three minutes on your task without sharing or evaluating it.', 3],
    ['Leave yourself a trace', 'Work for five minutes, then leave a note saying where to resume. Make the next start easier.', 5],
  ], 'What changes when this beginning does not have to impress anyone?'),
  card('begin-06', 'begin', 'Permission from the moon', 'orbit', [
    'Being new at something is a place to begin, not a verdict on you.',
    'A beginner needs practice and information, not an impressive first performance.',
    'You can be a beginner and take yourself seriously.',
  ], 'The moon is not embarrassed by its unfinished shape. Give yourself a first attempt with room left for learning.', [
    ['Name what is new', 'Finish the sentence: “I am learning how to…” Use a skill, not a judgment about yourself.', 1],
    ['Practice one piece', 'Pick the smallest part of that skill and practice it once, with no requirement to do it well.', 3],
    ['Make two attempts', 'Try the same small task twice. Look for one difference you can describe without calling either attempt good or bad.', 5],
  ], 'What is one thing you understand a little better now?'),
  card('begin-07', 'begin', 'Weather inside a square', 'tide', [
    'You can give this moment a small boundary.',
    'A clear stopping point can make a difficult beginning more manageable.',
    'Give the task five minutes of territory. It does not get the whole day.',
  ], 'Draw a little square around the weather. You are choosing a limited experiment, not signing away your afternoon.', [
    ['Choose an ending', 'Decide when to stop: after one item, one paragraph, or two minutes.', 1],
    ['Work inside the square', 'Work for your chosen two-minute interval. Stop and decide whether to continue, without obligation.', 2],
    ['Test a work window', 'Set a five-minute timer. Work on one clearly named task, then record what that amount of time was enough for.', 5],
  ], 'Did having permission to stop change how it felt to begin?'),
  card('begin-08', 'begin', 'The garden of clocks', 'bloom', [
    'A slower beginning can still move you toward something you care about.',
    'Choose a pace you can work with today instead of comparing it with an imagined schedule.',
    'You can move at your pace and still move.',
  ], 'Somewhere, a garden grows clocks instead of flowers. None of them agree. Your next action can fit the time and energy you actually have.', [
    ['Find today’s pace', 'Choose a task you could do in one minute with the energy available right now.', 1],
    ['Give it a little room', 'Do one three-minute piece of that task. Notice the work itself, without comparing your pace.', 3],
    ['Plan a sustainable return', 'Do five minutes, then name a realistic cue for returning: after lunch, after opening your laptop, or when you next have a gap.', 5],
  ], 'What pace made it possible to keep going today?'),
  card('begin-09', 'begin', 'The comet’s workshop', 'orbit', [
    'You may be able to make the beginning easier by changing what is around it.',
    'Before asking for more effort, remove one practical obstacle.',
    'Clear the runway. Starting does not have to be a wrestling match.',
  ], 'Even a comet benefits from an open stretch of sky. One missing tool, confusing instruction, or distracting tab may be the thing to solve first.', [
    ['Find the snag', 'Name one practical thing making this task harder to start.', 1],
    ['Remove one obstacle', 'Close a distracting tab, find a needed tool, or write down the question blocking you.', 3],
    ['Prepare and begin', 'Use two minutes to remove one obstacle, then spend three minutes trying the task in the changed setup.', 5],
  ], 'What became easier when the setup changed?'),
  card('begin-10', 'begin', 'A window left unfinished', 'tide', [
    'You can leave something unfinished and still make a useful start.',
    'Progress can be a clear next step, even when the work is not complete.',
    'Make something you can return to. Finish is not today’s entry fee.',
  ], 'An unfinished window still lets in light. Leave behind a useful piece and a clear place to pick it up again.', [
    ['Leave a starting point', 'Write the title of the thing you want to make or the first question you want to answer.', 1],
    ['Add one useful piece', 'Add a paragraph, a list of three points, or one assembled part. It can remain incomplete.', 3],
    ['Make a good handoff', 'Work for five minutes. Before stopping, write “Next, I will…” with one specific action.', 5],
  ], 'What would help your future self return without starting from scratch?'),
  card('begin-11', 'begin', 'A star in the drawer', 'bloom', [
    'You may already have a small piece of what you need.',
    'Look for a useful resource before assuming you have to begin from nothing.',
    'Open the drawer. Use what is already yours to work with.',
  ], 'A forgotten star has been waiting between the pencils. An old note, a previous attempt, or a skill from elsewhere might give you a foothold.', [
    ['Find one resource', 'Name one tool, note, experience, or person that could help with your first step.', 1],
    ['Bring it within reach', 'Find that resource and write one way you could use it for this task.', 3],
    ['Borrow a beginning', 'Use one existing resource to make a five-minute first attempt. Note what it helped you do.', 5],
  ], 'Which resource made the beginning less empty?'),
  card('begin-12', 'begin', 'The returning path', 'tide', [
    'Coming back is a beginning you are allowed to make.',
    'A gap does not erase the work already done. Start from the current situation.',
    'Return at the next useful step. You do not owe the gap a punishment.',
  ], 'A path can disappear under leaves and still be there. Look for the next practical foothold, without turning the time away into another task.', [
    ['Find your place', 'Look at the last thing you did and name where the work currently stands.', 1],
    ['Make one return', 'Spend three minutes on the next small piece. Leave catching up out of the assignment.', 3],
    ['Restart with a smaller promise', 'Work for five minutes, then choose a smaller, realistic next session based on what you learned today.', 5],
  ], 'What made returning possible this time?'),

  // SPEAK — preparation, clear requests, and space for a voice without coercion.
  card('speak-01', 'speak', 'A lantern in your throat', 'bloom', [
    'What you mean deserves a little space, even if your words arrive quietly.',
    'A clear sentence can carry your point without a perfect delivery.',
    'Your voice does not have to thunder to count.',
  ], 'Picture a lantern instead of a spotlight. You only need enough light for the next sentence.', [
    ['Find your sentence', 'Write one sentence you wish you could say. Keep it plain and specific.', 1],
    ['Hear it once', 'Read that sentence aloud privately, or quietly in your head. Remove words that hide the main point.', 3],
    ['Choose a place for it', 'If there is a suitable, low-stakes conversation, share that one sentence. Otherwise, rehearse it and choose where you might use it.', 5],
  ], 'Which words sounded most like what you actually meant?'),
  card('speak-02', 'speak', 'The pause has wings', 'tide', [
    'You are allowed a moment to find your words.',
    'Pausing can give you time to answer more accurately.',
    'Take the beat. An immediate answer is not always the clearest one.',
  ], 'A small pause opens its wings between a question and an answer. You can use that space without apologizing for needing it.', [
    ['Keep a pause phrase', 'Choose a phrase: “Let me think about that,” or “I want a moment to put this clearly.”', 1],
    ['Rehearse the space', 'Say your pause phrase, wait a few seconds, then answer a question you expect to be asked.', 3],
    ['Use a thoughtful pause', 'In a suitable conversation, try your pause phrase. If no conversation is available, rehearse with three ordinary questions.', 5],
  ], 'What could you say more clearly after giving yourself a moment?'),
  card('speak-03', 'speak', 'A question-shaped key', 'orbit', [
    'Asking a question can be a way of participating.',
    'A specific question can move a conversation forward when a polished answer is unavailable.',
    'You can enter the room with a question.',
  ], 'Some doors open to curiosity. You do not have to know everything before your contribution can be useful.', [
    ['Find the unknown', 'Write one question about something you genuinely want to understand.', 1],
    ['Sharpen the question', 'Add enough context that someone could answer your question. Keep it to one topic.', 3],
    ['Ask where it fits', 'Ask your question in a suitable low-stakes setting, or prepare it for the next relevant conversation.', 5],
  ], 'What became easier when your job was to ask, not to impress?'),
  card('speak-04', 'speak', 'A fence made of flowers', 'bloom', [
    'You can be considerate and still name a limit.',
    'A clear boundary can describe what you can offer without attacking anyone.',
    'A kind voice is allowed to say no.',
  ], 'A flowering fence is still a fence. Start with a low-stakes limit you can express simply and choose carefully when to use it.', [
    ['Name your limit', 'Draft one sentence about an ordinary limit: “I can do this tomorrow,” or “I have ten minutes.”', 1],
    ['Make it clear', 'Rewrite your draft so it says what you can or cannot offer. Remove unnecessary excuses.', 3],
    ['Practice a boundary', 'Rehearse a low-stakes boundary, or use it in an appropriate situation where you feel comfortable doing so.', 5],
  ], 'How can your words respect both your capacity and the other person?'),
  card('speak-05', 'speak', 'The lighthouse request', 'tide', [
    'You are allowed to ask clearly for a small thing you need.',
    'A specific request gives another person a better chance to understand what would help.',
    'Turn on the light. Say what would be useful.',
  ], 'A lighthouse signals one thing at a time. A request can be clear without assuming the answer will be yes.', [
    ['Name the help', 'Write one concrete thing that would help you, such as an explanation, ten minutes, or a missing detail.', 1],
    ['Shape the request', 'Draft a request with what you need and when. Leave room for the other person to say what is possible.', 3],
    ['Make a suitable request', 'Send or say the request to an appropriate person if you choose. Otherwise, save the draft for a fitting moment.', 5],
  ], 'What did making the request specific change?'),
  card('speak-06', 'speak', 'One chair for your thought', 'orbit', [
    'Your thought can take up one chair without having to fill the whole room.',
    'A short, relevant contribution is enough to participate.',
    'Bring one useful thought. That is a real contribution.',
  ], 'There is a little chair with your thought’s name on it. Choose one point instead of preparing an entire performance.', [
    ['Choose your point', 'Write one relevant thought for an upcoming discussion.', 1],
    ['Give it a reason', 'Add one example or reason that explains your point. Practice saying both in under a minute.', 3],
    ['Make room for it', 'Share your point in a suitable discussion, or prepare a short written version for the next opportunity.', 5],
  ], 'What would you count as participation if perfection were not required?'),
  card('speak-07', 'speak', 'Two moons can differ', 'orbit', [
    'You can see things differently and still speak with care.',
    'A disagreement is clearer when it names the specific point and your reason.',
    'Keep your respect. Keep your point of view, too.',
  ], 'Two moons can light the same sea from different angles. You can express a difference without turning it into a contest.', [
    ['Find the specific difference', 'Write the exact point you see differently. Avoid labels about the other person.', 1],
    ['Draft a respectful difference', 'Try: “I see this part differently because…” Add one reason and one genuine question.', 3],
    ['Practice without a contest', 'Rehearse your view and a curious question. If an appropriate low-stakes moment arises, use them and listen to the reply.', 5],
  ], 'What part of your view matters most to communicate accurately?'),
  card('speak-08', 'speak', 'The rehearsal cloud', 'tide', [
    'Practicing your words does not make them less yours.',
    'A little rehearsal can reduce how much you have to invent in the moment.',
    'Give your words a practice flight.',
  ], 'A cloud offers a soft place for a first attempt. You can rehearse without demanding that the real conversation follow a script.', [
    ['Write the opening', 'Draft the first sentence of a conversation you want to have.', 1],
    ['Try it aloud', 'Practice your opening twice. Keep the version that sounds natural to you.', 3],
    ['Rehearse a turn', 'Practice your opening, one likely reply, and a follow-up question. Leave space for a real person to surprise you.', 5],
  ], 'Which part feels more familiar after a little practice?'),
  card('speak-09', 'speak', 'A mirror with windows', 'bloom', [
    'You can ask for feedback about one part of your work without putting your whole self on trial.',
    'Specific feedback is easier to use than a general verdict.',
    'Ask for a useful observation, not a judgment on your worth.',
  ], 'This mirror has windows in it. Choose a question that lets information in while keeping the focus on a particular piece of work.', [
    ['Choose a feedback target', 'Name one part of your work you would like to understand better.', 1],
    ['Ask a useful question', 'Draft a question such as “Where is this explanation unclear?” or “Which part needs an example?”', 3],
    ['Invite one observation', 'Ask a trusted, relevant person your specific question, if available. Otherwise, review your own work using the same question.', 5],
  ], 'Which kind of feedback could you turn into a next action?'),
  card('speak-10', 'speak', 'The ordinary voice planet', 'orbit', [
    'You can sound like yourself and still have something useful to say.',
    'Plain words can communicate a strong idea accurately.',
    'Use your own words. Borrowed grandeur is optional.',
  ], 'On this planet, ordinary words have their own gravity. You do not need to sound like someone else to make your meaning clear.', [
    ['Say it plainly', 'Write your main point as if explaining it to someone you feel comfortable with.', 1],
    ['Remove the disguise', 'Replace a phrase that feels unnatural with words you would actually use.', 3],
    ['Make a clear version', 'Write or speak a one-minute explanation in your own words. Check whether a listener would know your main point.', 5],
  ], 'What became clearer when you stopped trying to sound impressive?'),
  card('speak-11', 'speak', 'A sentence can mend', 'tide', [
    'You can clarify a sentence after you have said it.',
    'Repairing a misunderstanding is a communication skill you can practice.',
    'You are allowed a second sentence.',
  ], 'Words are not wet cement. If a small misunderstanding needs attention, a brief clarification can help more than replaying it privately.', [
    ['Find the intended meaning', 'Write what you meant in one plain sentence.', 1],
    ['Draft a clarification', 'Try: “I realize that came out unclearly. What I meant was…” Keep the focus on the misunderstanding.', 3],
    ['Choose a useful repair', 'If clarification would be appropriate, share it. Otherwise, rehearse the clearer wording for a future conversation.', 5],
  ], 'What does being able to clarify give you permission to try?'),
  card('speak-12', 'speak', 'The listening constellation', 'bloom', [
    'You can contribute by listening carefully and responding to what is actually there.',
    'A thoughtful follow-up can connect your voice to the conversation.',
    'You do not have to outshine the room to take part in it.',
  ], 'A constellation is made of connections between lights. One attentive question or reflection can be a meaningful contribution.', [
    ['Notice one detail', 'Think of something a person recently said that you would like to understand better.', 1],
    ['Make a follow-up', 'Write a follow-up question that refers to that detail and leaves the person room to answer.', 3],
    ['Offer your attention', 'In a suitable conversation, ask one genuine follow-up and listen before planning your next sentence.', 5],
  ], 'What did you notice when contributing did not mean performing?'),

  // CREATE — useful play, experiments, and tangible artifacts.
  card('create-01', 'create', 'The beautiful wrong door', 'bloom', [
    'Your first draft can be a place to discover what you mean.',
    'A rough draft lets you make choices that are impossible while the page is empty.',
    'Give the idea a body. It can be awkward at first.',
  ], 'A wrong-looking door may still open somewhere interesting. Make an attempt before deciding what the finished thing should be.', [
    ['Make one mark', 'Write one line, draw one shape, or place one element. It does not need to survive the next draft.', 1],
    ['Make a rough little thing', 'Create for three minutes without deleting. Pick one fragment worth exploring.', 3],
    ['Build a first specimen', 'Make a five-minute rough version. Name one part to keep and one thing to try differently.', 5],
  ], 'What did making something reveal about the idea?'),
  card('create-02', 'create', 'The three-color universe', 'orbit', [
    'Fewer choices can give your idea somewhere to begin.',
    'A small constraint can turn an open-ended task into a workable experiment.',
    'Build a tiny universe. Give it three rules.',
  ], 'An entire universe fits inside three colors, five words, or one ordinary object. A chosen limit can be a creative tool.', [
    ['Choose a boundary', 'Pick one constraint: three colors, five lines, one tool, or a one-minute length.', 1],
    ['Work inside it', 'Make a small thing within your chosen limit. Notice what the limit helps you decide.', 3],
    ['Try two versions', 'Make two quick versions using the same constraint. Compare what changed and what stayed interesting.', 5],
  ], 'Which decision became easier because you chose a limit?'),
  card('create-03', 'create', 'A whale made of windows', 'tide', [
    'You can begin by putting familiar things together in an unfamiliar way.',
    'Combining two ordinary ideas is a concrete creative experiment.',
    'Let two unlikely things meet. See what happens.',
  ], 'A whale made of windows swims through a library. Your combination can be much smaller; curiosity is enough to begin.', [
    ['Pick two things', 'Write down two ordinary objects or ideas you have noticed today.', 1],
    ['Let them meet', 'Sketch or describe something that combines them. Give it a name.', 3],
    ['Make the combination useful', 'Spend five minutes exploring how the combination could become a story, design, tool, or image.', 5],
  ], 'What surprised you when the two ideas met?'),
  card('create-04', 'create', 'The unfinished museum', 'bloom', [
    'An unfinished piece can still show you what you are learning.',
    'Keeping early attempts lets you see changes that memory might miss.',
    'Give the rough work a place in the museum.',
  ], 'This museum exhibits beginnings, revisions, and things that almost worked. Evidence of practice deserves a shelf of its own.', [
    ['Keep one attempt', 'Save a rough attempt you might otherwise discard. Add today’s date.', 1],
    ['Label the exhibit', 'Write one sentence about what you tried and one about what you learned.', 3],
    ['Make a small comparison', 'Compare this attempt with an earlier one, or make a second version. Name one concrete difference.', 5],
  ], 'What can you see in the work that you might otherwise forget?'),
  card('create-05', 'create', 'The seed with a handle', 'orbit', [
    'You can make the idea easier to pick up again.',
    'A small note about the next step can preserve momentum without requiring more work now.',
    'Leave a handle on the idea.',
  ], 'A seed with a handle is easy to carry into tomorrow. End with a useful clue instead of asking your future self to reconstruct everything.', [
    ['Leave a clue', 'Write one sentence describing the idea you want to return to.', 1],
    ['Name the next experiment', 'Add one specific thing to try next and why you are curious about it.', 3],
    ['Prepare the return', 'Make a small start, save the materials together, and leave a clear next-step note beside them.', 5],
  ], 'What would make this idea easier to return to?'),
  card('create-06', 'create', 'A galaxy in the detail', 'bloom', [
    'You can give one small part your attention.',
    'Improving a specific detail is a manageable way to develop a larger piece.',
    'Find one detail. Make it intentional.',
  ], 'A tiny screw holds a galaxy in place. Choose one detail you can actually change instead of trying to fix the whole universe.', [
    ['Choose one detail', 'Identify one word, shape, transition, or function that could be clearer.', 1],
    ['Try a revision', 'Make one change to that detail. Compare before and after.', 3],
    ['Test the change', 'Make two versions of the detail and choose the one that better serves your purpose. Write why.', 5],
  ], 'How did one deliberate change affect the whole piece?'),
  card('create-07', 'create', 'The horizon of almost', 'tide', [
    'Noticing what you want to improve can help you choose what to practice.',
    'The gap between your idea and your attempt can become a specific learning task.',
    'Turn “not there yet” into one thing to try.',
  ], 'The horizon moves as you approach it. Instead of judging the whole distance, identify one skill that would move this attempt closer to your intention.', [
    ['Name the gap', 'Write one specific difference between what you meant to make and what you made.', 1],
    ['Practice the missing piece', 'Choose a small exercise for that one skill and try it for three minutes.', 3],
    ['Bring practice back', 'Practice one skill briefly, then apply it to a small part of your work. Notice whether it helps.', 5],
  ], 'What specific skill would make your next attempt easier?'),
  card('create-08', 'create', 'The playful laboratory', 'orbit', [
    'You are allowed to make something with no plan to prove its value.',
    'A short experiment can be useful even when it produces no finished product.',
    'Give curiosity five minutes of laboratory time.',
  ], 'In this laboratory, the beakers contain possibilities. Choose an experiment small enough that an unexpected result is affordable.', [
    ['Ask a playful question', 'Write “What happens if…?” about a material, idea, or tool you already have.', 1],
    ['Try a low-stakes experiment', 'Test your question for three minutes. Observe what happens without scoring it.', 3],
    ['Follow one surprise', 'Try the experiment, then spend a few minutes exploring one unexpected result.', 5],
  ], 'What did you find interesting before you asked whether it was good?'),
  card('create-09', 'create', 'The gentle scissors', 'bloom', [
    'Revising your work can be an act of care for the idea.',
    'An edit changes a piece of work; it does not cancel the effort that made it.',
    'Keep the purpose. Cut what gets in its way.',
  ], 'These scissors only cut paper, never possibility. Preserve a copy, then make one change that serves what you are trying to communicate.', [
    ['Name the purpose', 'Write what you want this piece to do for someone who sees or uses it.', 1],
    ['Make one useful edit', 'Save a copy, then remove or simplify one part that distracts from that purpose.', 3],
    ['Compare with care', 'Revise one section, then compare versions against your stated purpose. Keep the version that serves it better.', 5],
  ], 'What became stronger when you made room for the main idea?'),
  card('create-10', 'create', 'A telescope facing inward', 'tide', [
    'Someone else’s work can offer a lesson without becoming a verdict on yours.',
    'A specific technique is more useful to study than a general comparison.',
    'Take the lesson. Leave the ranking.',
  ], 'Turn the telescope toward one observable technique. Admiration can become a practice plan instead of a measuring stick.', [
    ['Notice a technique', 'Name one specific thing you admire in a piece of work: rhythm, spacing, structure, or clarity.', 1],
    ['Study one choice', 'Describe how that technique works. Then imagine how you could practice it in your own small example.', 3],
    ['Make your own exercise', 'Practice the technique in an original five-minute exercise. Label it as practice and keep your own purpose in view.', 5],
  ], 'What can you learn here without ranking yourself against the maker?'),
  card('create-11', 'create', 'The lantern-sized audience', 'orbit', [
    'You can choose a small, thoughtful audience for an early idea.',
    'Sharing a small piece with a suitable person can give you specific information.',
    'Choose one good listener before imagining the whole world.',
  ], 'One lantern is enough to look at a new thing together. You can choose what to show, who to show it to, and what kind of response would help.', [
    ['Choose the small piece', 'Select one paragraph, image, function, or idea you would feel comfortable discussing.', 1],
    ['Frame the invitation', 'Draft a note explaining that it is early work and asking one specific question.', 3],
    ['Share by choice', 'If a suitable person is available, share your small piece and question. Otherwise, prepare a private preview for later.', 5],
  ], 'What conditions would make sharing feel useful to you?'),
  card('create-12', 'create', 'The small finished moon', 'bloom', [
    'A small thing can be complete enough for its purpose.',
    'Defining a modest finish line helps you decide when this version is done.',
    'Finish a small moon. You can build the solar system later.',
  ], 'Completion can be a chosen boundary. Decide what this version needs to do, and let the other possibilities wait for another version.', [
    ['Name enough', 'Write one sentence defining what “done for now” means for a small piece.', 1],
    ['Close one loop', 'Complete a three-minute piece using your definition of done. Resist adding a new requirement.', 3],
    ['Finish a tiny edition', 'Spend up to ten minutes finishing a deliberately small version. Save it and note what you would explore next time.', 10],
  ], 'What helped you distinguish complete enough from endlessly improvable?'),

  // RECOVER — concrete next steps after ordinary mistakes and setbacks.
  card('recover-01', 'recover', 'The cracked compass', 'tide', [
    'A difficult attempt does not have to describe your whole ability.',
    'One result is information about an attempt, not a complete measure of you.',
    'Keep the lesson. Refuse the total verdict.',
  ], 'A cracked compass can still point somewhere useful. Separate what happened from the larger story you are tempted to tell about yourself.', [
    ['Name one fact', 'Write one observable fact about what happened, without words like always, never, or useless.', 1],
    ['Separate fact and story', 'Write what happened, then write the interpretation you added. Mark which parts you can actually verify.', 3],
    ['Find a workable response', 'Choose one thing you could adjust next time. Make it a behavior or condition you can influence.', 5],
  ], 'What remains true when you remove the harshest interpretation?'),
  card('recover-02', 'recover', 'A bench on the moon', 'orbit', [
    'You can pause before deciding what a setback means.',
    'A short pause can give you room to choose your response.',
    'Sit down for a moment. The next decision can wait a beat.',
  ], 'There is a quiet bench on the moon with no performance review attached. A pause can be a deliberate part of returning.', [
    ['Set the task down', 'Look away from the task for a minute and notice three ordinary things around you.', 1],
    ['Choose after a pause', 'Take a short break from the task. Then decide whether to return, reduce it, or leave a note for later.', 3],
    ['Make a kinder restart', 'Pause briefly, then work on a smaller version for three minutes. Notice whether the smaller scope helps.', 5],
  ], 'What choice became available when you paused?'),
  card('recover-03', 'recover', 'The repair constellation', 'bloom', [
    'If something needs repair, one concrete repair can be enough to begin.',
    'A practical correction is more useful than repeatedly punishing yourself for a mistake.',
    'Put your energy into the repair you can actually make.',
  ], 'One repaired light changes the constellation. Start with what is in your control and keep the repair proportional to what happened.', [
    ['Find a repairable piece', 'Name one part of the situation you can correct or clarify.', 1],
    ['Plan one repair', 'Write the smallest practical correction and what you would need to do it.', 3],
    ['Make the small correction', 'If appropriate, make a low-stakes correction or clarification. Otherwise, prepare the materials needed for it.', 5],
  ], 'What action would help more than another round of self-criticism?'),
  card('recover-04', 'recover', 'The weather report', 'tide', [
    'You can describe a hard moment without turning it into your identity.',
    'Specific language makes a problem easier to respond to.',
    'Report the weather. Do not rename yourself after the storm.',
  ], '“That explanation was unclear” offers something to work on. “I am hopeless” closes the conversation before it begins.', [
    ['Make it specific', 'Replace one harsh label with a description of what happened in this particular situation.', 1],
    ['Add the context', 'Write what made the situation harder: time, missing information, unfamiliarity, or something else you observed.', 3],
    ['Write a useful report', 'Describe the event, one relevant condition, and one adjustment you could test next time.', 5],
  ], 'How does the problem change when it becomes specific?'),
  card('recover-05', 'recover', 'A softer landing pad', 'bloom', [
    'You can acknowledge disappointment without demanding an immediate comeback.',
    'A useful next step can be modest when something has not gone as hoped.',
    'Land first. Choose the next flight afterward.',
  ], 'A landing pad does not ask the rocket to celebrate. Give the disappointment a name, then choose what would be useful in the next few minutes.', [
    ['Name what mattered', 'Finish the sentence: “I hoped for this because…” Keep it honest and brief.', 1],
    ['Choose what helps now', 'Pick one practical next action: tidy the materials, note the result, ask a question, or pause.', 3],
    ['Make room for a next version', 'Write what you hoped for, what happened, and one change you might test when you are ready.', 5],
  ], 'What does this disappointment tell you about what mattered to you?'),
  card('recover-06', 'recover', 'The apology lantern', 'tide', [
    'Taking responsibility can be specific and proportionate.',
    'A useful apology names the action and, where possible, a repair.',
    'Own the part that is yours. Make the repair clear.',
  ], 'A lantern lights one patch of ground. Focus on the specific action you are responsible for without claiming every problem in the room.', [
    ['Name your part', 'Write the specific action you would take responsibility for. Leave unrelated judgments out.', 1],
    ['Draft a proportionate apology', 'Draft a brief apology that names your action and a realistic repair, without demanding reassurance.', 3],
    ['Choose a fitting repair', 'If an apology is appropriate, refine or share it in a suitable way. Let the other person have their own response.', 5],
  ], 'What would responsibility look like without turning into self-erasure?'),
  card('recover-07', 'recover', 'The salvaged starship', 'orbit', [
    'Some part of the effort may still be useful, even if the result disappointed you.',
    'Look for reusable work, new knowledge, or a clearer next question.',
    'Check the wreckage for working parts.',
  ], 'A starship that missed its destination may still have a good engine. Notice what can be carried into the next attempt.', [
    ['Find one working part', 'Name one useful note, skill, contact, or piece of work that came from the attempt.', 1],
    ['Save the useful part', 'Collect a reusable piece and write how it could help next time.', 3],
    ['Build from what remains', 'Use one saved piece in a smaller next attempt. Spend five minutes testing whether it helps.', 5],
  ], 'What did this attempt give you that you did not have before?'),
  card('recover-08', 'recover', 'A staircase with rests', 'bloom', [
    'You can choose a gentler re-entry after a difficult attempt.',
    'Reducing the next task can help you test your footing.',
    'Take the next stair, not the entire staircase.',
  ], 'This staircase has a landing after every step. Returning can begin with something familiar and deliberately small.', [
    ['Choose familiar ground', 'Name one small part of the task you already know how to do.', 1],
    ['Try the familiar part', 'Spend three minutes on that familiar piece, with no requirement to tackle the hardest part yet.', 3],
    ['Add one manageable stretch', 'Do a familiar piece, then try one slightly newer piece. Stop and note what helped.', 5],
  ], 'Which step felt manageable enough to take today?'),
  card('recover-09', 'recover', 'The experiment after rain', 'tide', [
    'You can try a different approach without declaring the first effort worthless.',
    'Changing one variable makes it easier to learn from another attempt.',
    'Change one thing. Give the next attempt a new question.',
  ], 'After the rain, the laboratory opens again. Choose one adjustment so the next result can tell you something specific.', [
    ['Choose one change', 'Name one thing you could adjust: timing, instructions, tools, scope, or preparation.', 1],
    ['Make a small test', 'Plan a three-minute test using that one change. Write what you want to observe.', 3],
    ['Try the revised approach', 'Run a small test and record what changed. An unclear result is still a reason to ask a better question.', 5],
  ], 'What did this attempt help you learn about the approach?'),
  card('recover-10', 'recover', 'A ledger of effort', 'orbit', [
    'You can notice the effort you made without pretending the outcome was what you wanted.',
    'Recording your actions gives a fuller picture than recording results alone.',
    'Count what you actually did. The result is only part of the record.',
  ], 'This ledger has room for preparation, persistence, and asking for help. Use concrete facts instead of trying to force yourself to feel positive.', [
    ['Record one action', 'Write one specific thing you did during the attempt.', 1],
    ['Make a fuller record', 'List three actions you took, including preparation or asking for information.', 3],
    ['Find a strength in the facts', 'Review your actions and identify one useful behavior you could repeat in a future attempt.', 5],
  ], 'Which action deserves to remain visible, regardless of the result?'),
  card('recover-11', 'recover', 'The loose thread', 'bloom', [
    'One difficult moment does not require you to untangle everything at once.',
    'Choosing a single priority can make a messy situation more workable.',
    'Find one loose thread. Start there.',
  ], 'A knot made of clouds looks enormous until you find an edge. Choose one piece that is both useful and within your reach.', [
    ['Find one priority', 'Write the one practical thing that would help most in the next ten minutes.', 1],
    ['Make the priority smaller', 'Break that thing into a first step you can finish in three minutes.', 3],
    ['Move one piece forward', 'Work on your first step for five minutes. Leave the other problems on a list for later decisions.', 5],
  ], 'What became more workable when you chose only one priority?'),
  card('recover-12', 'recover', 'Tomorrow has a workshop', 'orbit', [
    'You can leave yourself something useful for another attempt.',
    'A short, factual note can turn today’s experience into a resource.',
    'Leave tomorrow a tool, not a verdict.',
  ], 'Tomorrow’s workshop is not open yet, but you can put a useful note through the door. Write the kind of instructions you would want to receive.', [
    ['Leave one helpful note', 'Write: “Next time, it may help to…” Complete it with one concrete action.', 1],
    ['Make a brief handoff', 'Record what you tried, what happened, and one adjustment to consider.', 3],
    ['Prepare one useful tool', 'Spend five minutes making a checklist, template, or setup change that could support your next attempt.', 5],
  ], 'What would you want your future self to remember accurately?'),

  // BELONG — authenticity, mutuality, and modest opportunities for connection.
  card('belong-01', 'belong', 'A chair with your name', 'bloom', [
    'You do not have to become someone else to offer a small part of yourself.',
    'A genuine detail can give another person something real to connect with.',
    'Bring one true thing about yourself into the room.',
  ], 'There is a chair that does not require a costume. You can choose one ordinary preference, interest, or thought to share.', [
    ['Name a true detail', 'Write one ordinary thing you enjoy or care about without explaining why it is impressive.', 1],
    ['Give it words', 'Describe that interest in two natural sentences, as if speaking with someone curious.', 3],
    ['Share a small true thing', 'If a suitable moment arises, share your detail with someone receptive. You can also save it for a future introduction.', 5],
  ], 'Which detail felt most like you when you stopped editing for approval?'),
  card('belong-02', 'belong', 'The hello-shaped bridge', 'tide', [
    'Connection can begin with something ordinary and small.',
    'A simple greeting is a complete social action, even if it does not become a long conversation.',
    'Build the bridge one hello at a time.',
  ], 'This bridge is only one word long at first. You can offer a greeting without making yourself responsible for what happens afterward.', [
    ['Choose a simple opening', 'Think of an ordinary greeting that feels natural to you.', 1],
    ['Prepare a low-stakes hello', 'Choose a suitable person or setting and a simple opening. There is no requirement to make it memorable.', 3],
    ['Offer a small connection', 'If an appropriate opportunity is available, greet someone or send a brief friendly check-in. Let the response be theirs.', 5],
  ], 'What part of reaching out was within your control?'),
  card('belong-03', 'belong', 'The constellation between us', 'orbit', [
    'You can look for one shared interest without needing to match in every way.',
    'A specific point of curiosity can support a conversation between different people.',
    'Find one connecting star. You do not need identical skies.',
  ], 'Constellations connect distinct lights. A shared question, place, activity, or interest can be enough for a beginning.', [
    ['Notice a shared point', 'Name one topic or activity you and another person might both be curious about.', 1],
    ['Make a real question', 'Write an open question about that shared point. Ask about their experience rather than testing their knowledge.', 3],
    ['Explore one connection', 'Use your question in a suitable conversation, or spend a few minutes learning enough to ask it thoughtfully later.', 5],
  ], 'What connection can exist without either person having to be the same?'),
  card('belong-04', 'belong', 'A room in your colors', 'bloom', [
    'You can make one small choice that reflects what matters to you.',
    'A value becomes easier to recognize when you connect it to a specific action.',
    'Put one of your colors back in the room.',
  ], 'A room can change with a single unexpected color. Choose one small expression of a value, preference, or interest that is yours.', [
    ['Name a value', 'Choose something you care about: curiosity, fairness, craft, kindness, independence, or a word of your own.', 1],
    ['Find its small form', 'Write one three-minute action that would express that value today.', 3],
    ['Make it visible to yourself', 'Do one small action that reflects your chosen value. Record what you did in plain, specific words.', 5],
  ], 'What did this action show you about what matters to you?'),
  card('belong-05', 'belong', 'The garden has edges', 'tide', [
    'You can care about connection and still keep room for yourself.',
    'Knowing your capacity can help you choose a manageable way to participate.',
    'Keep a little space for yourself inside the invitation.',
  ], 'A garden grows within its edges. You can decide how much time, energy, or personal detail you want to offer in an ordinary interaction.', [
    ['Name your capacity', 'Choose one limit that would make an upcoming interaction more manageable.', 1],
    ['Plan a clear option', 'Draft a simple way to participate within that limit, such as a shorter visit or a later reply.', 3],
    ['Choose a manageable form', 'If appropriate, communicate your preferred timing or level of participation. You may also rehearse the words first.', 5],
  ], 'What form of participation would leave room for you too?'),
  card('belong-06', 'belong', 'The two-way river', 'tide', [
    'A connection can have room for what you offer and what you need.',
    'Mutual conversation includes sharing and listening, rather than doing all the work yourself.',
    'You do not have to carry both banks of the river.',
  ], 'This river moves in both directions. Notice whether you are making room for another person while also allowing yourself to be present.', [
    ['Notice your part', 'Think of a recent conversation. Name one thing you offered and one thing you would have liked to share.', 1],
    ['Make room for both', 'Prepare one genuine question and one brief personal detail for a future conversation.', 3],
    ['Try a balanced exchange', 'In a suitable conversation, ask a question and share one related detail of your own. Notice how the exchange unfolds.', 5],
  ], 'What would a little more mutuality look like to you?'),
  card('belong-07', 'belong', 'The unranked sky', 'orbit', [
    'You can have a different path without needing to justify it in every room.',
    'A comparison may leave out the context that shaped each person’s life.',
    'Step out of the ranking long enough to notice your own direction.',
  ], 'The sky does not arrange its stars into a career ladder. Bring your attention back to one thing you want to understand, make, or practice.', [
    ['Find your direction', 'Write one thing you want to learn or do, without mentioning anyone else’s progress.', 1],
    ['Return to a chosen action', 'Choose a three-minute action connected to that interest.', 3],
    ['Make your own evidence', 'Do a small action toward your interest and record exactly what you did. Keep other people’s milestones out of this note.', 5],
  ], 'What matters to you when nobody is being ranked?'),
  card('belong-08', 'belong', 'A thread in the tapestry', 'bloom', [
    'You can participate in a small way before you feel fully at home.',
    'A modest contribution can help you learn how a group works.',
    'Add one thread. You do not need to weave the whole room.',
  ], 'A tapestry has space for threads of different lengths. Choose a small, appropriate contribution without making yourself responsible for belonging instantly.', [
    ['Find one contribution', 'Think of one small way to take part in a group or shared activity you already know.', 1],
    ['Prepare your thread', 'Draft a useful question, offer a small practical help, or find one relevant detail to contribute.', 3],
    ['Take a modest part', 'If a suitable opportunity exists, make your small contribution. Otherwise, prepare it for the next gathering.', 5],
  ], 'What kind of participation felt natural enough to repeat?'),
  card('belong-09', 'belong', 'The quiet planet is inhabited', 'orbit', [
    'A quiet moment can still hold your interests, preferences, and sense of self.',
    'You can use a little time alone to notice what you enjoy without an audience.',
    'Make a little room for what you like, even when nobody is watching.',
  ], 'A quiet planet has rivers, music, and interesting stones. Choose one ordinary thing you enjoy for its own sake.', [
    ['Notice a preference', 'Name a small thing you enjoy that does not need to be productive or impressive.', 1],
    ['Spend a little time with it', 'Give that interest three minutes of attention, using what is already available.', 3],
    ['Make a personal corner', 'Arrange a small collection of notes, sounds, objects, or ideas connected to something you enjoy.', 5],
  ], 'What did you choose when there was nobody to impress?'),
  card('belong-10', 'belong', 'The familiar lighthouse', 'tide', [
    'You can begin with a person or place that already feels a little familiar.',
    'An existing point of connection can make a small social step easier to choose.',
    'Look for a familiar light before crossing the whole ocean.',
  ], 'You do not have to start in the busiest harbor. Think of an ordinary setting or person where a small connection would fit.', [
    ['Name a familiar light', 'Think of a person, group, or ordinary place where you have felt reasonably comfortable.', 1],
    ['Find a fitting gesture', 'Draft a brief check-in, a thank-you, or a question that suits that connection.', 3],
    ['Reconnect by choice', 'If appropriate, make that small gesture. You can also save the draft until a suitable moment.', 5],
  ], 'What made this connection feel more approachable?'),
  card('belong-11', 'belong', 'An invitation with windows', 'bloom', [
    'You can make a small invitation while leaving room for another person’s answer.',
    'A clear, low-pressure invitation does not have to guarantee a yes to be worthwhile.',
    'Offer the invitation. You do not have to control the reply.',
  ], 'An invitation with windows lets air in. Make the proposal specific and easy to respond to, without treating the answer as a measure of your worth.', [
    ['Choose something simple', 'Think of a low-stakes activity you would enjoy sharing with someone.', 1],
    ['Draft the invitation', 'Name the activity and a possible time. Leave the person room to decline or suggest another option.', 3],
    ['Offer it when appropriate', 'If it fits the relationship and situation, send your invitation. Otherwise, save it as a draft for later.', 5],
  ], 'What part of making the invitation can you recognize as your own effort?'),
  card('belong-12', 'belong', 'The name beneath the costume', 'orbit', [
    'You can notice when you are working too hard to seem like someone else.',
    'A small authentic choice can help you recognize your own preferences.',
    'Loosen one button on the costume.',
  ], 'You do not need a dramatic reinvention. Choose one ordinary moment where you can answer honestly about a preference or interest.', [
    ['Find a real preference', 'Finish “Actually, I prefer…” about something ordinary and low-stakes.', 1],
    ['Practice an honest answer', 'Write a simple way to express that preference without apologizing for having it.', 3],
    ['Choose a small honest moment', 'When a suitable low-stakes choice appears, express your real preference. Notice how it feels to make room for it.', 5],
  ], 'What part of yourself would you like to leave a little more room for?'),

  // UNCERTAIN — proportionate experiments rather than unsupported certainty.
  card('uncertain-01', 'uncertain', 'A compass made of questions', 'orbit', [
    'You can take a thoughtful step without knowing how everything will turn out.',
    'A useful next step can reduce uncertainty even when it cannot remove it.',
    'Trade the demand for certainty for one good question.',
  ], 'This compass points toward the next useful question. Find something you can learn before asking yourself to decide the entire future.', [
    ['Name the unknown', 'Write the one unanswered question that matters most for your next small decision.', 1],
    ['Choose an information step', 'Identify a reliable place or person that could help answer your question.', 3],
    ['Gather one useful fact', 'Spend up to ten minutes looking for an answer. Record the source and what remains uncertain.', 10],
  ], 'What do you know now, and what are you still assuming?'),
  card('uncertain-02', 'uncertain', 'The reversible door', 'bloom', [
    'Some choices can be tried gently and changed later.',
    'A reversible, low-stakes experiment can be easier to assess than a permanent commitment.',
    'Look for a door you can walk back through.',
  ], 'Not every choice has to be a one-way portal. First check whether a small trial is possible and what it would cost to undo.', [
    ['Check the stakes', 'Name a small choice and write whether it can be changed easily. Avoid using this exercise for major or irreversible decisions.', 1],
    ['Design a small trial', 'For a reversible choice, write what a short trial would look like and when you would review it.', 3],
    ['Try and observe', 'Run a low-stakes five-minute trial if one fits. Note what you would keep, change, or investigate next.', 5],
  ], 'What did the trial reveal that imagining both options did not?'),
  card('uncertain-03', 'uncertain', 'The two-pocket coat', 'tide', [
    'You can make room for what you know and what you do not know.',
    'Separating facts from assumptions can make a decision easier to examine.',
    'Give facts one pocket and guesses the other.',
  ], 'This coat has two deep pockets. Neither has to be empty before you can decide what information would help next.', [
    ['Sort one thought', 'Write one statement about the situation and label it fact, assumption, or unanswered question.', 1],
    ['Make two small lists', 'List what you can verify and what you are assuming. Keep each list to three points.', 3],
    ['Check one assumption', 'Choose one important assumption and spend a few minutes finding a way to check it.', 5],
  ], 'Which assumption most needs checking before you act?'),
  card('uncertain-04', 'uncertain', 'The lantern-sized future', 'orbit', [
    'You only need enough light for the part you can act on now.',
    'A near-term decision is easier to work with than an imagined chain of every possible outcome.',
    'Light the next few feet. Let the horizon stay a horizon.',
  ], 'A lantern is not a sunrise, but it is useful. Separate your next real action from possibilities that do not require a decision today.', [
    ['Name today’s decision', 'Write the actual small decision in front of you, without adding later decisions.', 1],
    ['Find the nearest action', 'Choose a practical step that belongs to today’s decision and takes only a few minutes.', 3],
    ['Act within the light', 'Take that small step, then record what next decision, if any, is now clearer.', 5],
  ], 'Which part needed your attention now, and which part could wait?'),
  card('uncertain-05', 'uncertain', 'The values north star', 'bloom', [
    'What matters to you can help guide a small choice.',
    'A value can provide a criterion when several ordinary options are reasonable.',
    'Choose one north star for this decision.',
  ], 'A north star does not choose the road for you. It gives you a direction to compare your options against.', [
    ['Choose a criterion', 'For a low-stakes choice, name what matters most: ease, learning, care, time, or another value.', 1],
    ['Compare two options', 'Write how each of two options serves your chosen criterion. Notice a tradeoff for each.', 3],
    ['Make a considered small choice', 'Choose a low-stakes option based on your criterion, then note what you want to learn from it.', 5],
  ], 'What did your chosen criterion make easier to see?'),
  card('uncertain-06', 'uncertain', 'The not-yet library', 'orbit', [
    'Not knowing yet is a description of your information, not your ability.',
    'You can identify a knowledge gap and choose a way to learn about it.',
    'Put “yet” on the shelf. Find the next useful page.',
  ], 'The library has a room for unanswered questions. Choose one small gap you can name clearly enough to investigate.', [
    ['Name what is missing', 'Finish “I do not yet understand…” with one specific topic or step.', 1],
    ['Make a learning question', 'Turn the gap into a focused question and identify a suitable source.', 3],
    ['Learn one piece', 'Spend up to ten minutes exploring the question, then explain the part you understand in your own words.', 10],
  ], 'What can you explain now that was less clear before?'),
  card('uncertain-07', 'uncertain', 'The waiting room of stars', 'tide', [
    'You can choose what to do while an answer is still outside your control.',
    'Separating waiting from available action can make the next few minutes clearer.',
    'Let the answer be pending. Give yourself one useful task.',
  ], 'Some stars take time to arrive. Identify whether there is a useful follow-up now, or whether your attention can go somewhere else for a while.', [
    ['Name what is yours', 'Write one thing you can influence while you wait, even if it is simply preparing a question.', 1],
    ['Choose a waiting plan', 'Decide whether a follow-up is needed, when to check again, and one small task to do meanwhile.', 3],
    ['Use the available space', 'Spend five minutes on your chosen task. Keep the pending answer separate from the action you can take.', 5],
  ], 'What was available to you even while the answer was not?'),
  card('uncertain-08', 'uncertain', 'A spare umbrella for space', 'orbit', [
    'A simple backup can make an ordinary experiment feel more manageable.',
    'Planning for one likely obstacle can clarify how you would respond.',
    'Pack one spare umbrella. You do not need to predict every storm.',
  ], 'This umbrella is for one small patch of cosmic rain. Choose a realistic obstacle and a proportionate response instead of planning for every possibility.', [
    ['Name a likely snag', 'Identify one ordinary obstacle that could interrupt your small plan.', 1],
    ['Make an if-then plan', 'Write: “If this happens, I can…” Use a practical response within your control.', 3],
    ['Prepare the backup', 'Spend five minutes preparing that response, such as saving a copy, gathering a tool, or identifying another time.', 5],
  ], 'What felt more manageable once you had one simple backup?'),
  card('uncertain-09', 'uncertain', 'The clock with an exit', 'bloom', [
    'You can give an ordinary decision a reasonable amount of time.',
    'A time boundary can help you stop collecting information that no longer changes a small choice.',
    'Give the tiny decision a tiny committee meeting.',
  ], 'This clock has an exit door. For a genuinely low-stakes choice, decide what information is enough and when you will choose.', [
    ['Check that it is small', 'Choose an ordinary, reversible decision. Name the one thing you need to know before choosing.', 1],
    ['Set a modest boundary', 'Give yourself three minutes to compare up to two options against one criterion.', 3],
    ['Choose and review later', 'Make a low-stakes choice within five minutes. Write when, if ever, it would need to be reviewed.', 5],
  ], 'What information actually changed your choice?'),
  card('uncertain-10', 'uncertain', 'The bridge of questions', 'tide', [
    'You can ask for clarification before pretending you understand.',
    'Checking expectations can prevent effort built on the wrong assumption.',
    'Ask what the bridge is supposed to reach.',
  ], 'A bridge is easier to build when the other bank is named. Clarify the task, the purpose, or the definition of finished.', [
    ['Find the unclear part', 'Write which part of an expectation or instruction you do not understand.', 1],
    ['Draft a clarification', 'Prepare one focused question, such as “What would a useful first version include?”', 3],
    ['Get a clearer starting point', 'Ask an appropriate person your question if available. Otherwise, list the assumptions you would need to verify before proceeding.', 5],
  ], 'What could become easier with one clarified expectation?'),
  card('uncertain-11', 'uncertain', 'The cup that knows its size', 'bloom', [
    'Your next step can fit the capacity you have today.',
    'Time and energy are useful constraints when choosing a manageable action.',
    'Choose a step that fits the cup you are holding.',
  ], 'A cup does not become a failure because it is not a lake. Plan with your actual time, tools, and attention.', [
    ['Check your capacity', 'Name how much time you have and one thing that would make the task easier.', 1],
    ['Choose a fitting action', 'Pick a three-minute action that fits your available time and tools.', 3],
    ['Test the fit', 'Try a small action for five minutes or less. Adjust the scope if it is larger than expected.', 5],
  ], 'What did choosing a realistic size make possible?'),
  card('uncertain-12', 'uncertain', 'A little evidence of courage', 'orbit', [
    'You can notice a thoughtful action even when the outcome is still unknown.',
    'Recording what you did creates a concrete reference for the next uncertain moment.',
    'Keep the receipt for the step you took.',
  ], 'This receipt records an action, not a guarantee. A question asked, an attempt made, or a choice reviewed can become something real to look back on.', [
    ['Name a recent step', 'Write one small action you took while you were unsure.', 1],
    ['Record the evidence', 'Add what made it difficult and what helped you act anyway. Keep both details specific.', 3],
    ['Carry one lesson forward', 'Review a past uncertain step and choose one helpful behavior to use again in a small current situation.', 5],
  ], 'What does the action you actually took tell you about what you can try next?'),
]);

export const SPARK_COUNT = SPARKS.length;
