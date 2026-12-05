import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Radar } from 'react-chartjs-2';
import ThoughtReel from './ThoughtReel';
import 'chart.js/auto';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const feedbackUrl = (thinker = '') => `https://github.com/AnkittSharmaa/SocraticSpectrum-frontend/issues/new?title=${encodeURIComponent(thinker ? `Feedback on ${thinker}` : 'Socratic Spectrum feedback: interpretation or match')}&body=${encodeURIComponent(`What felt inaccurate or unclear?\n\n${thinker ? `Thinker: ${thinker}\n` : 'Thinker or question (if relevant):\n'}\nWhat you expected, or how you would interpret it:\n\n`)}`;
const FEEDBACK_URL = feedbackUrl();
const QUESTIONS = [
  'People are free to shape who they become.',
  'Morality should be guided by universal principles.',
  'Craving and attachment are major sources of human suffering.',
  'Life has a meaning waiting to be discovered.',
  'Reason should lead when choices are difficult.',
  'Understanding what causes our emotions can make us less ruled by them.',
  'Our destiny is predetermined.',
  'Belief in a higher power is necessary for a meaningful life.',
  'Art can reveal truths that reason cannot.',
  'Honesty is the right choice even when it causes harm.',
  'Personal happiness is a worthy purpose for a life.',
  'A person can be deeply moral without belief in a creator god.',
  'Existence is more important than essence.',
  'People are inherently good.',
  'Art is shaped by the society and material conditions in which it is made.',
  'People should be free to make their own choices as long as they do not harm others.',
  'Death is the end of our existence.',
  'A person can flourish without wealth or material comfort.',
  'Peace is more valuable than justice.',
  'Life should be driven more by passion than reason.',
  "A society's institutions shape people's opportunities.",
  'When deciding whether an action is right, its results matter more than the rule it follows.',
  'A society should be judged by how it treats its most vulnerable people.',
  'Sometimes, a community’s needs should come before one person’s wishes.',
  'Good character depends more on practiced habits than intentions alone.',
  'We should focus on what is within our control and accept what is not.',
  'Poetry and art can express truths ordinary language misses.',
  'A good life depends on living in harmony with the natural world.',
  'History reveals patterns that help explain how societies rise and fall.',
  'Freedom is most meaningful when people can act together in public life.',
];
const QUESTION_DOMAINS = [
  'worldview', 'ethics', 'ethics', 'worldview', 'worldview', 'ethics', 'worldview', 'worldview', 'worldview', 'ethics',
  'ethics', 'ethics', 'worldview', 'ethics', 'worldview', 'publicLife', 'worldview', 'ethics', 'ethics', 'ethics',
  'publicLife', 'ethics', 'publicLife', 'publicLife', 'ethics', 'publicLife', 'worldview', 'worldview', 'publicLife', 'publicLife',
];
const QUESTION_EXPLANATIONS = {
  'People are free to shape who they become.': 'This asks whether your choices can shape your character and future. Or do you think your life is mostly decided by things outside your control?',
  'Morality should be guided by universal principles.': 'This asks whether the same basic rules about right and wrong should apply to everyone. Or should people decide what is right based on their own situation?',
  'Craving and attachment are major sources of human suffering.': 'This asks whether clinging to what we want or resisting change causes much of our distress. It does not mean that every wish or relationship is bad.',
  'Life has a meaning waiting to be discovered.': 'This asks whether life has a purpose that already exists for us to find. Or do people make their own meaning as they live?',
  'Reason should lead when choices are difficult.': 'This asks whether careful thinking should guide hard decisions more than feelings do. Consider which one you tend to trust when the stakes are high.',
  'Understanding what causes our emotions can make us less ruled by them.': 'This asks whether noticing why a feeling arises can help you respond more freely instead of being pushed around by it.',
  'Our destiny is predetermined.': 'This asks whether the future is already set, even if we cannot see it yet. Or do people have real choices that can change what happens?',
  'Belief in a higher power is necessary for a meaningful life.': 'This asks whether a person needs to believe in God or a higher power to have a meaningful life. Or can someone find meaning without that belief?',
  'Art can reveal truths that reason cannot.': 'This asks whether stories, music, or images can help us understand things that logic alone may miss. Think of art as a way of seeing, not just entertainment.',
  'Honesty is the right choice even when it causes harm.': 'This asks whether telling the truth is always the right thing to do, even if it hurts someone. Or can there be times when kindness matters more than full honesty?',
  'Personal happiness is a worthy purpose for a life.': 'This asks whether making your own life happier is a good goal to aim for. It does not say that your happiness must matter more than everyone else’s.',
  'A person can be deeply moral without belief in a creator god.': 'This asks whether someone can act ethically without believing a god created the universe. It does not ask whether religion can also guide people toward good lives.',
  'Existence is more important than essence.': 'This asks whether the life you actually live matters more than any fixed nature or role you were born with. In simple terms: do your choices make you who you are?',
  'People are inherently good.': 'This asks whether people are mostly kind and well-intentioned by nature. Or do you think people mostly look out for themselves unless society teaches them otherwise?',
  'Art is shaped by the society and material conditions in which it is made.': 'This asks whether the time, society, and resources around an artist influence the art they create. Or can art be understood mostly apart from those conditions?',
  'People should be free to make their own choices as long as they do not harm others.': 'This asks whether people should make their own choices unless those choices harm someone else. It is about when society may step in to limit a person’s freedom.',
  'Death is the end of our existence.': 'This asks whether a person stops existing completely when they die. Or do you believe some part of a person continues afterward?',
  'A person can flourish without wealth or material comfort.': 'This asks whether a good life is possible without money or many comforts. It contrasts inner character and relationships with material conditions.',
  'Peace is more valuable than justice.': 'This asks whether keeping things calm is more important than correcting unfairness and holding people accountable. Which should come first when they conflict?',
  'Life should be driven more by passion than reason.': 'This asks whether strong interests and feelings should guide your life more than careful planning and logic. You can value both; choose which should lead.',
  "A society's institutions shape people's opportunities.": 'This asks whether things like schools, laws, and workplaces affect the chances people get in life. Or do you think individual effort matters much more than these systems?',
  'When deciding whether an action is right, its results matter more than the rule it follows.': 'This asks whether you should judge a choice mainly by what happens because of it, or by whether it follows a moral rule. For example, would a good result make it okay to break a rule?',
  'A society should be judged by how it treats its most vulnerable people.': 'This asks whether we can tell how fair a society is by looking at how it treats people with the least power or support. Think of people facing poverty, illness, or exclusion.',
  'Sometimes, a community’s needs should come before one person’s wishes.': 'This asks what should happen when one person’s wants conflict with the well-being of their community. Agree if the community should sometimes come first; disagree if the person’s choice should usually come first.',
  'Good character depends more on practiced habits than intentions alone.': 'This asks whether being good comes mostly from repeatedly practicing good habits, rather than simply wanting or intending to do the right thing.',
  'We should focus on what is within our control and accept what is not.': 'This asks whether it is better to spend effort on things you can influence and let go of things you cannot. For example, your choices are yours; other people’s reactions are not.',
  'Poetry and art can express truths ordinary language misses.': 'This asks whether poems, paintings, or music can communicate ideas that everyday words struggle to explain. Think about how a work of art can make you feel or understand something.',
  'A good life depends on living in harmony with the natural world.': 'This asks whether living well means respecting nature and the limits of the world around us. Or can people live well while shaping nature mainly to meet their needs?',
  'History reveals patterns that help explain how societies rise and fall.': 'This asks whether studying the past can show repeated causes behind a society’s success or decline. Or do you think each society’s story is too different for such patterns to help?',
  'Freedom is most meaningful when people can act together in public life.': 'This asks whether freedom is more than making private choices—whether people also need a voice in public decisions. Think of speaking up, joining with others, and helping shape shared rules.',
};

const EXTENSION_WEIGHTS = {
  'Albert Camus': [3,3,4,4,3,4,4,3,3,4], 'Friedrich Nietzsche': [3,3,2,5,5,3,4,2,4,2], 'Søren Kierkegaard': [3,3,4,3,4,4,4,3,3,4],
  'Jean-Paul Sartre': [4,4,4,5,3,2,3,3,3,4], 'Immanuel Kant': [3,3,4,4,5,3,3,3,3,4], Plato: [4,3,4,3,4,3,4,3,4,4],
  'Karl Marx': [5,5,5,4,4,2,3,3,5,4], 'Gautama Buddha': [3,4,5,3,4,5,4,5,3,3], Confucius: [4,4,4,4,5,4,3,4,5,5],
  'Adi Shankaracharya': [3,3,4,3,4,4,3,5,3,2], 'Guru Nanak': [4,5,5,4,4,4,4,4,3,4], 'Fyodor Dostoevsky': [4,3,4,3,3,3,5,3,3,3],
  'Franz Kafka': [4,3,4,4,3,3,4,3,3,2], 'G. W. F. Hegel': [5,4,4,4,4,3,4,3,5,4], 'Islamic philosophy': [4,4,5,4,4,4,4,4,4,4],
  'Ibn Khaldun': [5,4,5,4,4,3,3,4,5,4], 'Mary Wollstonecraft': [4,5,5,5,4,3,4,3,4,4], 'Simone de Beauvoir': [4,5,5,5,3,3,4,3,4,4],
  'Ayn Rand': [2,2,2,5,4,3,2,2,3,1], 'Marcus Aurelius': [4,4,4,3,5,5,3,4,5,4], Epictetus: [3,3,4,3,5,5,2,4,3,3],
  Rumi: [3,4,5,4,3,4,5,4,3,4], 'Lao Tzu': [3,3,4,3,4,5,4,5,3,3], Zhuangzi: [3,3,4,3,3,4,5,5,3,3],
  'Hannah Arendt': [5,4,5,4,4,2,4,3,5,5], 'Jiddu Krishnamurti': [3,3,4,4,3,4,4,5,3,2],
  'John Locke': [4,3,3,5,4,3,3,3,4,4], 'John Stuart Mill': [4,5,5,5,3,3,4,3,4,4],
  'Baruch Spinoza': [3,3,4,4,3,4,3,5,4,2], Aristotle: [3,3,4,4,5,4,4,5,4,4],
  'Arthur Schopenhauer': [3,3,4,3,3,3,5,4,3,2], 'Jean-Jacques Rousseau': [4,1,5,4,4,3,4,4,4,4],
};
// Explicitly curated positions are scored. A 3 is an unknown/placeholder and
// is excluded; 1, 2, 4, and 5 are authored profile positions.
const FOCUSED_QUESTION_TARGETS = {
  16: { 'John Locke': 5, 'John Stuart Mill': 5, 'Ayn Rand': 5 },
  22: { 'Immanuel Kant': 1, 'John Stuart Mill': 5 },
  24: { 'Karl Marx': 5, Confucius: 5, 'G. W. F. Hegel': 5, 'Ibn Khaldun': 5, 'Guru Nanak': 4, 'Marcus Aurelius': 5, Epictetus: 5, 'John Stuart Mill': 5, Aristotle: 4, 'Jean-Jacques Rousseau': 5, 'Ayn Rand': 1 },
};
// Only these question/profile links are used in scoring. All other values are unknown (3).
const SUPPORTED_PROFILE_QUESTIONS = {
  'Albert Camus': [1, 4, 8, 12], 'Friedrich Nietzsche': [1, 2, 4, 12, 13], 'Søren Kierkegaard': [1, 4, 8],
  'Jean-Paul Sartre': [1, 4, 7, 8, 12, 13], 'Immanuel Kant': [2, 5, 10, 12, 22], Plato: [2, 5, 9, 17],
  'Karl Marx': [2, 12, 15, 18, 21, 23, 24, 29], 'Gautama Buddha': [3, 8, 12], Confucius: [21, 24, 25],
  'Adi Shankaracharya': [5, 17], 'Guru Nanak': [8, 21, 23, 24], 'Fyodor Dostoevsky': [4, 8, 17],
  'Franz Kafka': [21], 'G. W. F. Hegel': [21, 29, 30], 'Ibn Khaldun': [21, 24, 29],
  'Mary Wollstonecraft': [2, 5, 21, 23], 'Simone de Beauvoir': [1, 4, 12, 13, 21, 23],
  'Ayn Rand': [1, 2, 5, 11, 12, 16, 24], 'Marcus Aurelius': [5, 6, 18, 25, 26], Epictetus: [5, 6, 18, 25, 26],
  Rumi: [4, 8, 9], 'Lao Tzu': [18, 28], Zhuangzi: [9, 18, 28], 'Hannah Arendt': [21, 30],
  'John Locke': [2, 16, 21], 'John Stuart Mill': [11, 12, 16, 22], 'Baruch Spinoza': [5, 6, 7, 12, 28],
  'Jiddu Krishnamurti': [6, 8, 12],
  Aristotle: [5, 11, 25], 'Arthur Schopenhauer': [3, 9, 18], 'Jean-Jacques Rousseau': [14, 18, 21, 24],
};
const withExtendedWeights = (profile) => {
  const weights = [...profile.weights, ...EXTENSION_WEIGHTS[profile.name]];
  Object.entries(FOCUSED_QUESTION_TARGETS).forEach(([questionNumber, targets]) => {
    weights[Number(questionNumber) - 1] = targets[profile.name] || 3;
  });
  // Item-specific corrections from the mapping audit.
  if (profile.name === 'Karl Marx') { weights[1] = 1; weights[14] = 5; weights[17] = 1; }
  if (profile.name === 'Ayn Rand') { weights[0] = 5; weights[1] = 5; }
  if (profile.name === 'Adi Shankaracharya') weights[16] = 1;
  if (profile.name === 'Gautama Buddha') { weights[2] = 5; weights[7] = 1; weights[11] = 5; }
  if (profile.name === 'Jiddu Krishnamurti') { weights[5] = 5; weights[7] = 1; weights[11] = 5; }
  if (profile.name === 'Arthur Schopenhauer') { weights[2] = 5; weights[17] = 5; }
  if (profile.name === 'Immanuel Kant') weights[11] = 5;
  if (['Albert Camus', 'Jean-Paul Sartre'].includes(profile.name)) { weights[7] = 1; weights[11] = 5; }
  if (profile.name === 'Søren Kierkegaard' || profile.name === 'Fyodor Dostoevsky' || profile.name === 'Rumi') weights[7] = 5;
  if (profile.name === 'Plato' || profile.name === 'Fyodor Dostoevsky') weights[16] = 1;
  if (profile.name === 'Marcus Aurelius' || profile.name === 'Epictetus' || profile.name === 'Lao Tzu' || profile.name === 'Zhuangzi' || profile.name === 'Arthur Schopenhauer' || profile.name === 'Jean-Jacques Rousseau') weights[17] = 5;
  if (profile.name === 'Aristotle' || profile.name === 'Karl Marx') weights[17] = 1;
  if (['Albert Camus', 'Friedrich Nietzsche', 'Jean-Paul Sartre', 'Immanuel Kant', 'Karl Marx', 'Gautama Buddha', 'Ayn Rand', 'John Stuart Mill', 'Baruch Spinoza'].includes(profile.name)) weights[11] = 5;
  if (['Confucius', 'Aristotle', 'Marcus Aurelius', 'Epictetus'].includes(profile.name)) weights[24] = 5;
  if (['Marcus Aurelius', 'Epictetus', 'Baruch Spinoza'].includes(profile.name)) weights[5] = 5;
  if (profile.name === 'Karl Marx') weights[2] = 3;
  if (profile.name === 'Gautama Buddha') weights[2] = 5;
  if (profile.name === 'Baruch Spinoza') weights[6] = 5;
  const supportedSet = new Set(SUPPORTED_PROFILE_QUESTIONS[profile.name] || []);
  const curatedWeights = weights.map((weight, index) => supportedSet.has(index + 1) ? weight : 3);
  const supportedQuestions = [...supportedSet].filter((question) => curatedWeights[question - 1] !== 3);
  return {
    ...profile,
    weights: curatedWeights,
    supportedQuestions,
    matchable: profile.matchable !== false && supportedQuestions.length >= 2,
  };
};

const THINKER_DETAILS = {
  'Albert Camus': ['Absurdism', 'Camus explored the tension between our search for meaning and a universe that offers no easy answers. He argued for facing that tension honestly and choosing solidarity, freedom, and a vivid life.', 'How can we live fully without pretending to have every answer?'],
  'Friedrich Nietzsche': ['Value creation', 'Nietzsche challenged inherited moral systems and asked how people might create values that affirm life. His work returns to self-overcoming, courage, and becoming who you are.', 'Which of your values have you chosen for yourself?'],
  'Søren Kierkegaard': ['Existential Christianity', 'Kierkegaard wrote about inwardness, anxiety, faith, and the responsibility of making personal commitments. For him, a life cannot be lived by hiding behind abstract rules.', 'What commitment would you make if no one else could choose for you?'],
  'Jean-Paul Sartre': ['Existentialism', 'Sartre argued that people are not born with a finished identity: our choices help make us who we are. Freedom therefore comes with responsibility for how we live.', 'What do your everyday choices say about the person you are becoming?'],
  'Immanuel Kant': ['Deontological ethics', 'Kant grounded morality in reason and duty. He asked whether the principle behind an action could be applied consistently to everyone, and insisted that people must be treated as ends in themselves.', 'Would you accept everyone following the rule behind your choice?'],
  'Plato': ['Idealism', 'Plato explored justice, knowledge, education, and the nature of reality through dialogues. His theory of Forms asks whether the changing world points toward deeper, enduring truths.', 'What makes something truly just or good?'],
  'Karl Marx': ['Historical materialism', 'Marx analyzed how economic structures shape society, politics, and daily life. His work examined class relations and argued for changing systems that produce exploitation.', 'How do the systems around us shape the choices we can make?'],
  'Gautama Buddha': ['Buddhist philosophy', 'Buddhist teachings examine suffering, its causes, and the possibility of release through ethical conduct, meditation, and insight. Compassion and attention to change are central themes.', 'What changes when you observe a difficult feeling without holding onto it?'],
  'Confucius': ['Confucian ethics', 'Confucius emphasized learning, humane conduct, ritual, and the responsibilities people hold within relationships. Personal virtue and social harmony grow through practice.', 'What do we owe the people closest to us?'],
  'Adi Shankaracharya': ['Advaita Vedanta', 'Shankara is associated with Advaita Vedanta, a non-dual tradition that investigates the relationship between the self and ultimate reality. Careful reasoning and spiritual inquiry both matter.', 'What might remain when surface distinctions fall away?'],
  'Guru Nanak': ['Sikh philosophy', 'Guru Nanak taught devotion to one God, equality, honest work, and service. His message challenged social divisions and connected spiritual life with care for others.', 'How can spiritual conviction show up as service in everyday life?'],
  'Fyodor Dostoevsky': ['Moral psychology', 'Dostoevsky used fiction to explore conscience, freedom, faith, guilt, and responsibility. His characters wrestle with the consequences of ideas when those ideas meet real human lives.', 'Can a person reason their way out of responsibility?'],
  'Franz Kafka': ['Modernist literature', 'Kafka portrayed people caught in opaque institutions and unsettling situations. His stories give vivid form to alienation, uncertainty, and the search for meaning in systems we cannot fully understand.', 'How do you keep your sense of self inside an impersonal system?'],
  'G. W. F. Hegel': ['German idealism', 'Hegel saw history and thought as dynamic processes. Conflicts between ideas and ways of life can drive change toward new forms of understanding and freedom.', 'What can a disagreement reveal that either side misses alone?'],
  'Islamic philosophy': ['A diverse intellectual tradition', 'Islamic philosophy spans many thinkers and schools, bringing reason, revelation, ethics, and questions about existence into conversation. It includes distinct approaches rather than a single unified doctrine.', 'How can reason and faith inform one another?'],
  'Ibn Khaldun': ['Philosophy of history', 'Ibn Khaldun examined how social bonds, political authority, economics, and geography shape civilizations. His Muqaddimah offers a method for questioning historical reports and looking for social causes.', 'What forces help a community hold together, and what makes that bond weaken?'],
  'Mary Wollstonecraft': ['Enlightenment feminism', 'Wollstonecraft argued that women appear less capable when denied the education and independence needed to develop their reason. Her work connects equality with the conditions that let people become responsible agents.', 'Which inequalities are sustained by denying people the chance to learn?'],
  'Simone de Beauvoir': ['Existentialist feminism', 'De Beauvoir analyzed how freedom is lived within social conditions that can restrict it. Her philosophy connects personal choice with responsibility for the freedom of others.', 'How can we take responsibility for our own freedom while supporting others’ freedom?'],
  'Ayn Rand': ['Objectivism', 'Rand developed Objectivism, a philosophy centered on reason, individual rights, and rational self-interest. Her views are influential and contested; her essays make the argument directly.', 'What obligations, if any, do people have to one another?'],
  'Marcus Aurelius': ['Stoicism', 'Marcus Aurelius applied Stoic ideas to public duty and private conduct. His Meditations is a collection of personal notes about judgment, self-discipline, mortality, and acting well with others.', 'What is within your control in a difficult situation?'],
  'Epictetus': ['Stoicism', 'Epictetus taught that freedom begins by distinguishing what depends on us—especially our judgments and choices—from what does not. His surviving teachings were recorded by his student Arrian.', 'Which part of this situation is actually yours to choose?'],
  'Rumi': ['Sufi poetry', 'Rumi’s poetry explores love, spiritual longing, transformation, and the search for the divine. Read in translation, the poems reward attention to their imagery as well as their spiritual context.', 'What might love ask you to see differently?'],
  'Lao Tzu': ['Daoism', 'The Dao De Jing, traditionally associated with Lao Tzu, reflects on the Dao, simplicity, humility, and action that does not force outcomes. It is a short poetic text with many interpretive translations.', 'Where might less force lead to a better result?'],
  'Zhuangzi': ['Daoism', 'The Zhuangzi uses playful stories and shifts in perspective to question rigid distinctions and certainty. Its Inner Chapters are often recommended as an accessible place to begin.', 'What changes when you try seeing this from another point of view?'],
  'Hannah Arendt': ['Political philosophy', 'Arendt wrote about political action, public life, power, and the conditions that allow people to appear and act together. The Human Condition examines labor, work, and action as distinct parts of human life.', 'What can people accomplish together that they cannot do alone?'],
  'Jiddu Krishnamurti': ['Independent philosophical inquiry', 'Krishnamurti questioned psychological conditioning, dependence on authority, and fixed beliefs. He invited people to observe their own thoughts and reactions directly, without relying on a prescribed path.', 'What might you notice if you observed a reaction before judging it?'],
  'John Locke': ['Classical liberalism', 'Locke argued that people have natural rights and that government is legitimate only through the consent of those it governs. His ideas strongly influenced later debates about liberty and political authority.', 'What rights should no government be allowed to take away?'],
  'John Stuart Mill': ['Liberalism and utilitarianism', 'Mill defended freedom of thought and individual choice, while also asking how actions affect people’s well-being. His work explores where personal liberty ends and preventing harm to others begins.', 'When should society be allowed to limit someone’s freedom?'],
  'Baruch Spinoza': ['Rationalism', 'Spinoza saw everything as part of one natural order. He believed that understanding the causes of our thoughts and emotions can help us become less ruled by them and live with greater freedom.', 'Could understanding why you feel something change how much it controls you?'],
  Aristotle: ['Virtue ethics', 'Aristotle connected a good life with developing virtues through practice. Practical wisdom helps us judge what a situation calls for, while friendship and community support human flourishing.', 'What quality could you build by practicing it a little each day?'],
  'Arthur Schopenhauer': ['Philosophical pessimism', 'Schopenhauer described life as shaped by restless striving that can bring suffering. He saw compassion and experiences such as music and art as ways to quiet that striving for a time.', 'Can art help us step outside our own wants and worries?'],
  'Jean-Jacques Rousseau': ['Social-contract theory', 'Rousseau explored how society and inequality shape people, and asked what makes political authority legitimate. He argued that a just community should be grounded in a shared public will.', 'What makes a rule feel like it belongs to everyone?'],
};
const SCALE_LABELS = ['Strongly disagree', 'Disagree', 'Neither agree nor disagree', 'Agree', 'Strongly agree'];
const answerInWords = (value) => ({ 1: 'strongly disagreed', 2: 'disagreed', 3: 'were in the middle', 4: 'agreed', 5: 'strongly agreed' }[Number(value)] || 'did not answer');

const READING_STARTERS = {
  'Albert Camus': [{ title: 'The Myth of Sisyphus', note: 'A direct introduction to Camus on absurdity and revolt.' }],
  'Friedrich Nietzsche': [{ title: 'On the Genealogy of Morality', note: 'A focused entry into his critique of moral values.' }],
  'Søren Kierkegaard': [{ title: 'Fear and Trembling', note: 'A compact, challenging work on faith and individual responsibility.' }],
  'Jean-Paul Sartre': [{ title: 'Existentialism Is a Humanism', note: 'A short introduction to freedom, choice, and responsibility.' }],
  'Immanuel Kant': [{ title: 'Groundwork of the Metaphysics of Morals', note: 'Kant’s concise statement of duty and moral principles.' }],
  Plato: [{ title: 'Apology', note: 'A short dialogue and an accessible first encounter with Socrates.' }, { title: 'Republic', note: 'A longer inquiry into justice, education, and political life.' }],
  'Karl Marx': [{ title: 'The Communist Manifesto', note: 'A brief political text; read alongside a historical introduction.' }],
  'Gautama Buddha': [{ title: 'The Dhammapada', note: 'A collection of short verses; translations differ, so an edition with notes helps.' }],
  Confucius: [{ title: 'The Analects', note: 'Conversations and sayings on virtue, learning, and relationships.' }],
  'Adi Shankaracharya': [{ title: 'Upadeśasāhasrī (A Thousand Teachings)', note: 'A primary text introducing Shankara’s Advaita Vedanta.' }],
  'Guru Nanak': [{ title: 'Selections from the Guru Granth Sahib', note: 'Read with a Sikh-authored translation or commentary for context.' }],
  'Fyodor Dostoevsky': [{ title: 'The Brothers Karamazov', note: 'A novel exploring freedom, faith, responsibility, and suffering.' }],
  'Franz Kafka': [{ title: 'The Trial', note: 'A novel about guilt, authority, and opaque institutions.' }],
  'G. W. F. Hegel': [{ title: 'Phenomenology of Spirit', note: 'A major but demanding work; a guide or companion is useful.' }],
  'Islamic philosophy': [{ title: 'A History of Islamic Philosophy — Majid Fakhry', note: 'A broad secondary introduction to a diverse tradition.' }],
  'Ibn Khaldun': [{ title: 'The Muqaddimah', note: 'Start with the sections on society, group solidarity, and political power.' }],
  'Mary Wollstonecraft': [{ title: 'A Vindication of the Rights of Woman', note: 'Her argument for women’s education and equal moral agency.' }],
  'Simone de Beauvoir': [{ title: 'The Ethics of Ambiguity', note: 'A philosophical entry point before taking on the longer The Second Sex.' }],
  'Ayn Rand': [{ title: 'The Virtue of Selfishness', note: 'A collection of essays presenting her Objectivist ethics; it is controversial and worth reading critically.' }],
  'Marcus Aurelius': [{ title: 'Meditations', note: 'Personal Stoic reflections on judgment, character, and public duty.' }],
  Epictetus: [{ title: 'Enchiridion (Handbook)', note: 'A brief practical summary; follow it with selected Discourses.' }],
  Rumi: [{ title: 'The Masnavi', note: 'Begin with selected stories in a translation that explains their Sufi context.' }],
  'Lao Tzu': [{ title: 'Dao De Jing (Tao Te Ching)', note: 'Compare translations; the short poetic chapters allow multiple readings.' }],
  Zhuangzi: [{ title: 'Zhuangzi — Inner Chapters', note: 'A good first section for its stories, humor, and shifting perspectives.' }],
  'Hannah Arendt': [{ title: 'The Human Condition', note: 'Her account of labor, work, and political action in public life.' }],
  'Jiddu Krishnamurti': [{ title: 'Freedom from the Known', note: 'An accessible introduction to his questions about conditioning, awareness, and self-understanding.' }],
  'John Locke': [{ title: 'Second Treatise of Government', note: 'His influential account of natural rights, consent, and the limits of government.' }],
  'John Stuart Mill': [{ title: 'On Liberty', note: 'A readable starting point on individual freedom and when society may limit it.' }, { title: 'Utilitarianism', note: 'A concise statement of his moral theory centered on well-being.' }],
  'Baruch Spinoza': [{ title: 'Ethics', note: 'His major work on God, nature, reason, emotion, and human freedom; a guide can help with its geometric style.' }],
  Aristotle: [{ title: 'Nicomachean Ethics', note: 'His account of virtue, practical wisdom, friendship, and human flourishing.' }],
  'Arthur Schopenhauer': [{ title: 'The World as Will and Representation', note: 'His major work on striving, suffering, and aesthetic experience; consider beginning with an introduction.' }],
  'Jean-Jacques Rousseau': [{ title: 'The Social Contract', note: 'His argument about political legitimacy and the general will; read alongside a historical guide.' }],
};

const THINKERS = [
  { name: 'Albert Camus', description: 'The absurdist who urged us to meet an indifferent universe with clarity, courage, and defiance.', weights: [4,3,2,1,4,4,4,1,4,4,5,3,4,4,3,3,3,3,3,5] },
  { name: 'Friedrich Nietzsche', description: 'A fierce advocate for self-overcoming and creating values fit for a life fully lived.', weights: [5,1,5,1,3,2,3,1,5,3,4,5,4,2,2,4,3,2,2,4] },
  { name: 'Søren Kierkegaard', description: 'An inward-looking thinker on faith, personal responsibility, and the risks of choosing.', weights: [3,3,3,5,3,3,5,4,2,5,4,5,4,3,4,4,3,2,3,4] },
  { name: 'Jean-Paul Sartre', description: 'The existentialist who held that freedom and responsibility are inseparable.', weights: [5,2,3,1,3,3,1,1,3,3,3,5,5,3,2,4,3,1,3,3] },
  { name: 'Immanuel Kant', description: 'A moral philosopher who asked us to act from principles we could will for everyone.', weights: [3,5,3,3,5,2,1,3,3,5,3,5,3,2,3,3,3,2,2,1] },
  { name: 'Plato', description: 'A seeker of lasting truths, ideal forms, and wisdom guided by reason.', weights: [3,4,3,3,4,3,4,4,2,3,3,4,3,4,2,2,3,4,2,4] },
  { name: 'Karl Marx', description: 'A critic of class and power who imagined a more equal social order.', weights: [3,4,2,2,4,2,4,3,2,3,4,2,2,3,5,2,2,4,4,4] },
  { name: 'Gautama Buddha', description: 'A teacher of compassion, mindful attention, and freedom from needless suffering.', weights: [2,3,3,4,2,3,2,4,3,3,2,3,4,5,3,2,3,2,4,3] },
  { name: 'Confucius', description: 'A thinker of virtue, learning, and the responsibilities we hold in relationship.', weights: [3,3,4,3,3,4,4,3,3,3,3,3,3,5,2,5,3,5,3,3] },
  { name: 'Adi Shankaracharya', description: 'A philosopher of non-duality who explored the unity beneath apparent difference.', weights: [3,2,3,4,4,5,4,5,2,4,3,4,4,2,3,3,4,4,3,4] },
  { name: 'Guru Nanak', description: 'A teacher of devotion, equality, honest work, and service to others.', weights: [4,3,3,2,4,3,5,4,4,5,3,3,5,4,4,3,2,2,5,3] },
  { name: 'Fyodor Dostoevsky', description: 'A novelist who examined conscience, suffering, freedom, and the struggle for faith.', weights: [4,4,4,5,4,4,3,4,4,5,3,4,4,4,4,4,3,4,4,5] },
  { name: 'Franz Kafka', description: 'A writer of alienation, uncertainty, and the strange machinery of modern life.', weights: [4,4,3,4,4,3,4,3,2,4,4,2,3,3,3,4,3,2,4,5] },
  { name: 'G. W. F. Hegel', description: 'A philosopher of history and change, shaped by the tensions within human ideas.', weights: [5,3,5,3,4,3,4,4,3,4,3,3,2,3,5,3,5,4,3,3] },
  { name: 'Islamic philosophy', description: 'A diverse intellectual tradition bringing reason, revelation, ethics, and questions about existence into conversation. It includes many thinkers and schools rather than one shared viewpoint.', weights: Array(20).fill(3), matchable: false },
  { name: 'Ibn Khaldun', description: 'A historian and social thinker who studied how solidarity, power, and economic life shape civilizations.', weights: [4,3,3,3,4,3,4,3,3,4,3,3,3,4,2,4,3,3,4,3] },
  { name: 'Mary Wollstonecraft', description: 'An Enlightenment writer who argued that equal education is essential to women’s freedom and moral development.', weights: [5,5,3,3,5,3,2,2,4,5,4,5,5,3,3,5,2,2,4,4] },
  { name: 'Simone de Beauvoir', description: 'An existentialist philosopher who examined freedom, gender, and the social conditions that shape a life.', weights: [5,2,4,1,4,3,1,1,4,4,3,5,5,3,2,4,3,1,3,3] },
  { name: 'Ayn Rand', description: 'The founder of Objectivism, known for defending reason, individual rights, and rational self-interest.', weights: [5,2,2,2,5,2,2,1,2,4,5,3,5,2,2,1,3,5,1,5] },
  { name: 'Marcus Aurelius', description: 'A Roman emperor and Stoic whose private notes reflect on character, duty, and what lies within our control.', weights: [3,4,4,3,5,3,4,3,3,5,3,4,3,3,3,4,4,2,4,3] },
  { name: 'Epictetus', description: 'A Stoic teacher who emphasized freedom through sound judgment and attention to what we can control.', weights: [3,4,4,3,5,3,4,3,2,5,2,4,3,3,2,3,4,1,3,3] },
  { name: 'Rumi', description: 'A Persian poet and Sufi mystic whose work explores love, spiritual longing, and transformation.', weights: [4,3,4,5,2,5,4,5,5,4,4,4,4,5,3,3,4,2,4,5] },
  { name: 'Lao Tzu', description: 'The tradition-linked author of the Dao De Jing, associated with simplicity and acting in accord with the Dao.', weights: [2,3,4,4,3,4,4,4,4,3,2,3,3,4,3,2,3,2,4,2] },
  { name: 'Zhuangzi', description: 'A Daoist writer whose stories question rigid certainty and invite a wider view of change and nature.', weights: [3,3,4,3,3,4,3,3,5,3,2,3,3,4,2,2,3,2,4,2] },
  { name: 'Hannah Arendt', description: 'A political thinker of public life, shared action, freedom, and the conditions of political responsibility.', weights: [4,4,3,3,4,3,3,2,4,5,3,4,4,3,3,5,3,2,5,3] },
  { name: 'Jiddu Krishnamurti', description: 'An Indian thinker who questioned psychological conditioning and authority, and emphasized self-observation, awareness, and freedom.', weights: [4,3,3,3,4,4,2,2,4,3,3,4,3,3,3,3,3,2,3,3] },
  { name: 'John Locke', description: 'An English philosopher who defended natural rights, government by consent, religious toleration, and limits on political power.', weights: [5,4,3,3,5,3,2,2,3,4,4,5,4,3,3,5,3,2,2,2] },
  { name: 'John Stuart Mill', description: 'A British philosopher who argued for individual liberty and assessed actions by their effects on well-being and harm.', weights: [5,3,4,3,5,4,3,1,4,2,5,5,4,4,3,5,3,2,3,3] },
  { name: 'Baruch Spinoza', description: 'A Dutch philosopher who understood nature as one lawful whole and sought freedom through reason and understanding.', weights: [2,4,3,1,5,2,4,3,3,3,3,4,2,3,3,2,3,2,3,2] },
  { name: 'Aristotle', description: 'An ancient Greek philosopher whose virtue ethics connects good character, practical wisdom, habit, and human flourishing.', weights: [3,4,4,4,5,3,3,3,3,3,4,4,2,3,4,3,3,2,3,2] },
  { name: 'Arthur Schopenhauer', description: 'A German philosopher known for his account of striving and suffering, and for the respite he found in compassion and art.', weights: [3,3,5,3,4,2,3,2,5,4,2,4,3,2,3,2,3,2,3,2] },
  { name: 'Jean-Jacques Rousseau', description: 'A Genevan philosopher who examined natural human goodness, inequality, education, and the foundations of legitimate political life.', weights: [4,2,4,3,4,4,2,2,3,3,4,4,3,5,3,2,3,2,3,4] },
];

const ALL_THINKERS = THINKERS.map(withExtendedWeights);
const getReadingStarters = (thinker) => {
  if (thinker.featuredWorks?.length) return thinker.featuredWorks;
  const name = thinker.name.toLowerCase();
  const key = Object.keys(READING_STARTERS).find((candidate) => {
    const normalized = candidate.toLowerCase();
    return name === normalized || name.includes(normalized) || normalized.includes(name)
      || (name.includes('hegel') && normalized.includes('hegel'));
  });
  return READING_STARTERS[key] || [];
};

function scoreMatches(answers, thinkers, questions) {
  return thinkers.filter(({ matchable, weights, supportedQuestions }) => matchable !== false
    && Array.isArray(weights) && weights.length === answers.length
    && Array.isArray(supportedQuestions) && supportedQuestions.length > 0)
    .map(({ name, weights, supportedQuestions }) => {
    const scoresByDomain = new Map();
    const supported = new Set(supportedQuestions);
    const questionBreakdown = [];
    answers.forEach((answer, index) => {
      if (!supported.has(index + 1)) return;
      const domain = questions[index]?.domain || QUESTION_DOMAINS[index] || 'worldview';
      if (!scoresByDomain.has(domain)) scoresByDomain.set(domain, []);
      const similarity = 1 - Math.abs(answer - weights[index]) / 4;
      scoresByDomain.get(domain).push(similarity);
      questionBreakdown.push({
        question: index + 1,
        statement: questions[index]?.text || QUESTIONS[index],
        topic: domain,
        userAnswer: answer,
        profileWeight: weights[index],
        difference: Math.abs(answer - weights[index]),
        similarityPercent: Math.round(similarity * 100),
      });
    });
    const domainBreakdown = [...scoresByDomain.entries()].map(([topic, scores]) => ({
      topic,
      questionCount: scores.length,
      averagePercent: Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 100),
    }));
    const totalDifference = questionBreakdown.reduce((sum, item) => sum + item.difference, 0);
    const includedQuestionNumbers = new Set(questionBreakdown.map(({ question }) => question));
    return {
      name,
      percent: questionBreakdown.length
        ? Math.round(100 * (1 - totalDifference / (4 * questionBreakdown.length)))
        : 0,
      supportedQuestionCount: includedQuestionNumbers.size,
      domainCount: domainBreakdown.length,
      domainBreakdown,
      questionBreakdown: questionBreakdown.filter(({ question }) => includedQuestionNumbers.has(question)),
      notComparedQuestions: answers.map((_answer, index) => {
        const question = index + 1;
        if (includedQuestionNumbers.has(question)) return null;
        return { question, reason: supported.has(question) ? 'profile weight is not available' : 'no supported profile position' };
      }).filter(Boolean),
    };
  }).filter((score) => score.supportedQuestionCount > 0).sort((a, b) => b.percent - a.percent);
}

function profileNameKey(name) {
  const key = String(name || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return key === 'georgwilhelmfriedrichhegel' ? 'gwfhegel' : key;
}

function filterBackendRanking(scores, thinkers) {
  if (!Array.isArray(scores)) throw new Error('The API returned an invalid ranking.');
  const knownProfiles = new Map(thinkers.map((thinker) => [profileNameKey(thinker.name), thinker]));
  const filtered = scores.filter((score) => {
    const profile = knownProfiles.get(profileNameKey(score?.name));
    return profile && profile.matchable !== false
      && Number.isFinite(Number(score.percent))
      && Number(score.supportedQuestionCount) > 0;
  }).map((score) => ({
    name: score.name,
    percent: Number(score.percent),
    supportedQuestionCount: Number(score.supportedQuestionCount),
    domainCount: Number(score.domainCount) || 0,
  })).sort((left, right) => right.percent - left.percent);
  if (!filtered.length) throw new Error('The API returned no usable thinker matches.');
  return filtered;
}

function logBrowserScoreDebug(answers, questions, thinkers, serverScores, calculationSource) {
  if (process.env.NODE_ENV !== 'development') return;
  const timestamp = new Date().toLocaleString();
  const localScores = scoreMatches(answers, thinkers, questions);
  const scoredNames = new Set(localScores.map(({ name }) => name));
  const skippedProfiles = thinkers.map((thinker) => {
    let reason = null;
    if (thinker.matchable === false) reason = 'library only (not ranked)';
    else if (!Array.isArray(thinker.weights) || thinker.weights.length !== answers.length) reason = 'profile and answer counts differ';
    else if (!Array.isArray(thinker.supportedQuestions) || thinker.supportedQuestions.length === 0) reason = 'no supported profile positions';
    else if (!scoredNames.has(thinker.name)) reason = 'no supported profile positions';
    return reason ? { name: thinker.name, reason } : null;
  }).filter(Boolean);

  console.groupCollapsed(`[Socratic Spectrum score debug] ${timestamp}`);
  console.log('Calculation source:', calculationSource);
  console.log('Formula: similarity = 1 - total absolute answer/profile differences divided by 4 times the number of supported questions; each supported question counts once.');
  console.table(answers.map((answer, index) => ({
    question: index + 1,
    statement: questions[index]?.text || QUESTIONS[index],
    topic: questions[index]?.domain || QUESTION_DOMAINS[index] || 'worldview',
    answer,
  })));
  if (skippedProfiles.length) {
    console.groupCollapsed(`Profiles not ranked (${skippedProfiles.length})`);
    console.table(skippedProfiles);
    console.groupEnd();
  }
  console.groupCollapsed(`Per-question and per-topic calculations (${localScores.length} profiles)`);
  localScores.forEach((profile) => {
    console.groupCollapsed(`${profile.name}: ${profile.percent}% similarity`);
    console.table(profile.questionBreakdown);
    console.table(profile.domainBreakdown);
    console.table(profile.notComparedQuestions);
    console.log('Final:', {
      percent: profile.percent,
      supportedQuestionCount: profile.supportedQuestionCount,
      domainCount: profile.domainCount,
    });
    console.groupEnd();
  });
  console.groupEnd();
  console.groupCollapsed('Backend ranking returned to the website');
  console.table(serverScores.map(({ name, percent, supportedQuestionCount, domainCount }, index) => ({
    rank: index + 1, name, percent, supportedQuestionCount, domainCount,
  })));
  console.groupEnd();
  console.groupCollapsed('Local calculation compared with backend result');
  const serverByName = new Map(serverScores.map((score) => [profileNameKey(score.name), score.percent]));
  console.table(localScores.map(({ name, percent, supportedQuestionCount, domainCount }) => ({
    name,
    localPercent: percent,
    backendPercent: serverByName.get(profileNameKey(name)),
    samePercent: serverByName.has(profileNameKey(name)) && serverByName.get(profileNameKey(name)) === percent,
    supportedQuestionCount,
    domainCount,
  })));
  console.groupEnd();
  console.log('Top three shown:', serverScores.slice(0, 3).map(({ name, percent }, index) => ({ rank: index + 1, name, percent })));
  console.groupEnd();
}

function App() {
  const [questions, setQuestions] = useState(QUESTIONS.map((text, index) => ({ text, domain: QUESTION_DOMAINS[index] })));
  const [thinkers, setThinkers] = useState(ALL_THINKERS);
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(3));
  const [results, setResults] = useState(null);
  const [resultsView, setResultsView] = useState('chart');
  const [currentPage, setCurrentPage] = useState(0);
  const [openExplanation, setOpenExplanation] = useState(null);
  const [screen, setScreen] = useState('home');
  const [expandedThinker, setExpandedThinker] = useState(null);
  const [focusThinker, setFocusThinker] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem('socratic-spectrum-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const questionsPerPage = 5;
  const pageCount = Math.ceil(questions.length / questionsPerPage);
  const startIndex = currentPage * questionsPerPage;
  const currentQuestions = questions.slice(startIndex, startIndex + questionsPerPage);

  useEffect(() => {
    let active = true;
    axios.get(`${API}/questions`).then((response) => {
      if (active && response.data.length) {
        setQuestions(response.data);
        setAnswers(Array(response.data.length).fill(3));
      }
    }).catch(() => {
      if (active) setNotice('Using the built-in assessment. Connect the API to load database questions.');
    });
    axios.get(`${API}/philosophers`).then((response) => {
      if (active && response.data.length) setThinkers(response.data);
    }).catch(() => {
      if (active) setNotice('Using the built-in thinker profiles.');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem('socratic-spectrum-theme', theme);
    } catch {
      // The selected theme still works for this visit when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    if (screen !== 'thinkers' || !focusThinker) return;
    const index = thinkers.findIndex((thinker) => thinker.name === focusThinker);
    if (index < 0) return;
    document.getElementById(`thinker-card-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setFocusThinker(null);
  }, [screen, focusThinker, thinkers]);

  const openThinker = (name) => {
    setResults(null);
    setExpandedThinker(name);
    setFocusThinker(name);
    setScreen('thinkers');
  };

  const handleChange = (index, value) => {
    setAnswers((previous) => previous.map((answer, i) => i === index ? Number(value) : answer));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setNotice('');
    try {
      const response = await axios.post(`${API}/submit`, { answers });
      const backendRanking = filterBackendRanking(response.data, thinkers);
      logBrowserScoreDebug(answers, questions, thinkers, backendRanking, 'filtered backend API ranking; per-question details recomputed in the browser from loaded profiles');
      setResults(backendRanking);
    } catch (error) {
      const localProfiles = thinkers.filter((thinker) => thinker.matchable !== false && Array.isArray(thinker.weights) && thinker.weights.length > 0);
      if (localProfiles.length) {
        const localScores = scoreMatches(answers, localProfiles, questions);
        logBrowserScoreDebug(answers, questions, localProfiles, localScores, 'local fallback because the API request failed');
        setResults(localScores);
        setNotice('Your results were calculated on this device.');
      } else {
        const localScores = scoreMatches(answers, ALL_THINKERS, questions);
        logBrowserScoreDebug(answers, questions, ALL_THINKERS, localScores, 'built-in local fallback because the API request failed');
        setResults(localScores);
        setNotice('Your results were calculated using the built-in thinker profiles.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setResultsView('chart');
    setAnswers(Array(questions.length).fill(3));
    setCurrentPage(0);
    setNotice('');
    setScreen('home');
  };

  const topMatches = useMemo(() => results ? [...results].sort((a, b) => b.percent - a.percent).slice(0, 3) : [], [results]);
  const matchEvidence = useMemo(() => {
    if (!results) return new Map();
    const recalculated = scoreMatches(answers, thinkers, questions);
    const byName = new Map(recalculated.map((score) => [profileNameKey(score.name), score]));
    return new Map(results.flatMap((match) => {
      const evidence = byName.get(profileNameKey(match.name));
      return evidence && evidence.percent === match.percent ? [[profileNameKey(match.name), evidence]] : [];
    }));
  }, [answers, questions, results, thinkers]);
  const descriptions = new Map(thinkers.map((thinker) => [thinker.name, thinker.description]));
  const thinkerDetails = (name) => {
    const normalizedName = name.toLowerCase();
    const knownName = Object.keys(THINKER_DETAILS).find((candidate) => {
      const normalizedCandidate = candidate.toLowerCase();
      return normalizedName === normalizedCandidate
        || normalizedName.includes(normalizedCandidate)
        || normalizedCandidate.includes(normalizedName)
        || (normalizedName.includes('hegel') && normalizedCandidate.includes('hegel'));
    });
    return THINKER_DETAILS[knownName] || ['Philosophical tradition', descriptions.get(name) || 'A perspective to explore.', 'What question would you ask this thinker?'];
  };
  const chartColors = theme === 'dark'
    ? { fill: 'rgba(225, 132, 100, .2)', line: '#e18464', grid: '#3b3d36', labels: '#d1cec4' }
    : { fill: 'rgba(204, 98, 67, .15)', line: '#c25c40', grid: '#e7e1d7', labels: '#534d43' };

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="#home" onClick={handleReset} aria-label="Socratic Spectrum home"><img className="brand-mark" src={`${process.env.PUBLIC_URL}/socratic-spectrum-mark.svg`} alt="" /> <span>SOCRATIC SPECTRUM</span></a>
        <nav className="site-nav" aria-label="Main navigation">
          <button className={`nav-link ${screen === 'home' ? 'active' : ''}`} onClick={() => { setScreen('home'); setResults(null); }}>Home</button>
          <button className={`nav-link ${screen === 'thinkers' ? 'active' : ''}`} onClick={() => { setScreen('thinkers'); setResults(null); }}>Meet the thinkers</button>
          <button className={`nav-link ${screen === 'method' ? 'active' : ''}`} onClick={() => { setScreen('method'); setResults(null); }}>How matching works</button>
          <button className="nav-cta" onClick={() => { setScreen('quiz'); setResults(null); setCurrentPage(0); }}>Take the reflection ↗</button>
          <button className="theme-toggle" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} aria-pressed={theme === 'dark'} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}><span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span></button>
        </nav>
      </header>

      {screen === 'home' && !results && <section className="hero content-width">
        <div className="hero-main">
          <p className="eyebrow">A PHILOSOPHICAL SELF-PORTRAIT</p>
          <h1>See what your ideas<br /><em>have in common.</em></h1>
          <p className="hero-copy">A thoughtful reflection on the questions that shape how you live, choose, and make sense of the world — alongside thinkers who asked them before you.</p>
          {notice && <p className="notice" role="status">{notice}</p>}
          <div className="hero-actions"><button className="primary-button" onClick={() => { setScreen('quiz'); setNotice(''); }}>Begin the reflection <span aria-hidden="true">↗</span></button><button className="hero-secondary" onClick={() => setScreen('thinkers')}>Explore the thinkers <span aria-hidden="true">→</span></button></div>
          <div className="hero-meta"><span>{questions.length} QUESTIONS</span><i /> <span>ABOUT {Math.max(4, Math.ceil(questions.length / 5))} MINUTES</span><i /> <span>NO RIGHT ANSWERS</span></div>
        </div>
        <ThoughtReel onBrowseThinker={openThinker} />
        <div className="home-feedback"><div><span className="feedback-kicker">HELP US GET IT RIGHT</span><p>Think we’ve misunderstood a thinker or an idea?</p></div><a href={FEEDBACK_URL} target="_blank" rel="noreferrer">Tell us what feels off <span aria-hidden="true">↗</span></a></div>
      </section>}

      {screen === 'thinkers' && !results && <section className="directory content-width">
        <p className="eyebrow">THE THINKER'S LIBRARY</p>
        <h1>Meet the minds<br /><em>behind the ideas.</em></h1>
        <p className="directory-intro">Explore {thinkers.length} philosophers and traditions in your results. Each offers a different way to question how we should live, what we can know, and what matters.</p>
        <div className="thinker-grid">{thinkers.map((thinker, index) => {
          const [tradition, about, prompt] = thinkerDetails(thinker.name);
          const readings = getReadingStarters(thinker);
          const expanded = expandedThinker === thinker.name;
          return <article className={`thinker-card ${expanded ? 'expanded' : ''}`} id={`thinker-card-${index}`} key={thinker._id || thinker.name}>
            <span className="thinker-card-number">{String(index + 1).padStart(2, '0')}</span>
            <p className="thinker-tradition">{tradition}</p>
            <h2>{thinker.name}</h2>
            <p className="thinker-summary">{thinker.description}</p>
            {expanded && <div className="thinker-extra"><p>{about}</p><p className="thinker-prompt">A question to sit with: <em>{prompt}</em></p>{readings.length > 0 && <div className="reading-suggestions"><p className="reading-heading">A good place to start</p>{readings.map((work) => <div className="reading-item" key={work.title}><strong>{work.title}</strong><span>{work.note}</span><a href={`https://books.google.com/books?q=${encodeURIComponent(`${work.title} ${thinker.name}`)}`} target="_blank" rel="noreferrer">Find a copy ↗</a></div>)}</div>}</div>}
            <button className="read-more" aria-expanded={expanded} onClick={() => setExpandedThinker(expanded ? null : thinker.name)}>{expanded ? 'Read less −' : 'Read about them +'}</button>
          </article>;
        })}</div>
        <div className="directory-footer"><p>Ready to see which perspectives resonate with you?</p><button className="primary-button" onClick={() => { setCurrentPage(0); setScreen('quiz'); }}>Begin the reflection <span>↗</span></button></div>
      </section>}

      {screen === 'method' && !results && <section className="method content-width">
        <p className="eyebrow">A FRIENDLY GUIDE TO THE SCORES</p>
        <h1>How matching<br /><em>works.</em></h1>
        <p className="method-intro">Think of each answer as a dot on a ruler. We compare your dots with a thinker's ideas, then find which profiles sit closest. There are no right answers, and a score never sums up a whole person.</p>

        <div className="method-steps">
          <article className="method-card"><span>01</span><h2>You answer 30 statements</h2><p>For each one, choose from 1 (strongly disagree) to 5 (strongly agree). Your answers describe what you think today; they are not a test you can pass or fail.</p></article>
          <article className="method-card"><span>02</span><h2>We compare only useful questions</h2><p>Each thinker has an estimated answer for questions connected to their ideas. For example, question 22 compares outcome-focused ethics with duty-and-rule ethics. If we do not have a clear enough position for a thinker, that question is skipped for them. A blank or uncertain view is not treated as “neutral.”</p></article>
          <article className="method-card"><span>03</span><h2>Nearby answers earn more</h2><p>The closer your answer is to a thinker's profile value, the more that question contributes. The same answer earns 100%; each step apart earns 75%, 50%, 25%, then 0% at the opposite ends.</p></article>
          <article className="method-card"><span>04</span><h2>Each supported answer counts once</h2><p>We average the differences across every question with a clear profile position. We do not drop a thinker just because one topic has fewer mapped questions. The result shows how many answers were used so you can judge the coverage.</p></article>
        </div>

        <div className="method-example"><p className="card-eyebrow">A QUICK EXAMPLE</p><h2>How the final score is made</h2><p>If four supported answers differ from a thinker's profile by 0, 1, 2, and 3 points, we average those differences across the full 1–5 scale.</p><div className="method-equation"><span>1 − (0 + 1 + 2 + 3) ÷ (4 × 4)</span><b>= 63% similarity</b></div><p className="method-small">The result also shows how many of your 30 answers were compared and which areas they cover.</p></div>

        <div className="method-note"><h2>What the score means—and what it doesn’t</h2><p>A higher score means your answers are closer to that profile on the questions we compared. It does not mean you are that philosopher, that they would agree with everything you believe, or that the score is a scientific measurement. Historical thinkers never filled in this quiz; their profile values are careful interpretations of their work.</p><p>Some entries describe a whole tradition with many different schools. For example, Islamic philosophy stays in the library, but is not scored as if it were one person with one shared opinion.</p></div>

        <div className="method-actions"><button className="secondary-button" onClick={() => setScreen('thinkers')}>Meet the thinkers</button><button className="primary-button" onClick={() => { setCurrentPage(0); setScreen('quiz'); }}>Take the reflection <span>↗</span></button></div>
      </section>}

      {screen === 'quiz' && !results && <section className="quiz content-width">
        <div className="quiz-heading"><div><p className="eyebrow">YOUR REFLECTION</p><h1>Let your instincts answer.</h1></div><button className="text-button" onClick={handleReset}>Exit</button></div>
        <div className="progress-meta"><span>REFLECTION {String(currentPage + 1).padStart(2, '0')} / {String(pageCount).padStart(2, '0')}</span><span>{Math.round(((startIndex + currentQuestions.length) / questions.length) * 100)}%</span></div>
        <div className="progress-track"><span style={{ width: `${((currentPage + 1) / pageCount) * 100}%` }} /></div>
        <div className="question-list">{currentQuestions.map((question, offset) => {
          const index = startIndex + offset;
          const value = answers[index] ?? 3;
          const explanationId = `question-help-${index}`;
          const isExplanationOpen = openExplanation === index;
          return <article className="question-card" key={question._id || index}>
            <div className="question-number">{String(index + 1).padStart(2, '0')}</div>
            <div className="question-content"><div className="question-title-row"><h2>{question.text}</h2><button className="question-help-toggle" type="button" aria-label={`${isExplanationOpen ? 'Hide' : 'Show'} simple explanation for question ${index + 1}`} aria-expanded={isExplanationOpen} aria-controls={explanationId} onClick={() => setOpenExplanation(isExplanationOpen ? null : index)}>i</button></div>
              {isExplanationOpen && <p className="question-help" id={explanationId} role="note">{QUESTION_EXPLANATIONS[question.text] || 'In simple terms, this asks whether you agree with the idea in this statement. Choose the answer that comes closest to what you think.'}</p>}
              <div className="scale-options" role="group" aria-label={`Your answer to: ${question.text}`}>{SCALE_LABELS.map((label, optionIndex) => { const option = optionIndex + 1; return <button key={option} className={`scale-option ${value === option ? 'selected' : ''}`} aria-label={`${option}: ${label}`} aria-pressed={value === option} onClick={() => handleChange(index, option)}><strong>{option}</strong><small>{label}</small></button>; })}</div>
              <p className="answer-caption">Choose how much you agree with this statement.</p>
            </div>
          </article>;
        })}</div>
        <div className="quiz-controls"><button className="secondary-button" onClick={() => setCurrentPage((page) => page - 1)} disabled={currentPage === 0}>← Previous</button>{currentPage < pageCount - 1 ? <button className="primary-button" onClick={() => { setCurrentPage((page) => page + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Continue <span>→</span></button> : <button className="primary-button" onClick={handleSubmit} disabled={loading}>{loading ? 'Reading your answers…' : 'Reveal my spectrum ↗'}</button>}</div>
        {notice && <p className="notice" role="status">{notice}</p>}
      </section>}

      {results && <section className="results content-width">
        <p className="eyebrow">YOUR PHILOSOPHICAL SELF-PORTRAIT</p><h1>Your ideas have <em>company.</em></h1><p className="hero-copy">These traditions share some of your instincts. Think of them as conversation starters, not labels.</p>
        <p className="match-method-note">We compare your answers with ideas associated with each thinker. Treat these matches as starting points for exploring their work, not labels or final judgments.</p>
                <div className="results-view-controls" role="group" aria-label="Choose how to view your results"><span>VIEW AS</span><button type="button" className={resultsView === 'chart' ? 'view-choice active' : 'view-choice'} aria-pressed={resultsView === 'chart'} onClick={() => setResultsView('chart')}>Graph</button><button type="button" className={resultsView === 'table' ? 'view-choice active' : 'view-choice'} aria-pressed={resultsView === 'table'} onClick={() => setResultsView('table')}>Table</button></div>
        <div className="results-grid"><div className="chart-card"><p className="card-eyebrow">{resultsView === 'chart' ? 'THE WIDER SPECTRUM' : 'ALL PHILOSOPHER MATCHES'}</p>{resultsView === 'chart' ? <div className="chart-wrap"><Radar data={{ labels: results.map((item) => item.name), datasets: [{ label: 'Similarity', data: results.map((item) => item.percent), backgroundColor: chartColors.fill, borderColor: chartColors.line, pointBackgroundColor: chartColors.line, borderWidth: 2 }] }} options={{ responsive: true, maintainAspectRatio: false, scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: chartColors.grid }, angleLines: { color: chartColors.grid }, pointLabels: { color: chartColors.labels, font: { size: 11 } } } }, plugins: { legend: { display: false } } }} /></div> : <div className="ranking-table-wrap"><table className="ranking-table"><thead><tr><th scope="col">#</th><th scope="col">Thinker</th><th scope="col">Affinity</th><th scope="col" className="ranking-bar-heading"><span className="visually-hidden">Match level</span></th></tr></thead><tbody>{[...results].sort((a, b) => b.percent - a.percent).map((item, index) => <tr key={item.name}><td>{String(index + 1).padStart(2, '0')}</td><th scope="row">{item.name}</th><td><strong>{item.percent}%</strong></td><td><div className="ranking-track" aria-label={`${item.percent}% affinity`}><span style={{ width: `${item.percent}%` }} /></div></td></tr>)}</tbody></table></div>}</div>
          <div className="matches"><p className="card-eyebrow">CLOSEST CURRENTS</p>{topMatches.map((match, index) => { const readings = getReadingStarters(thinkers.find((thinker) => thinker.name === match.name) || { name: match.name }); const evidence = matchEvidence.get(profileNameKey(match.name)); const orderedEvidence = evidence ? [...evidence.questionBreakdown].sort((a, b) => a.difference - b.difference || a.question - b.question) : []; const closest = orderedEvidence.slice(0, 2); const contrast = [...orderedEvidence].sort((a, b) => b.difference - a.difference || a.question - b.question).find((item) => item.difference >= 2); return <article className="match-card" key={match.name}><span className="match-rank">0{index + 1}</span><div className="match-info"><div className="match-title"><h2>{match.name}</h2><span>{match.percent}% affinity</span></div><div className="match-track"><span style={{ width: `${match.percent}%` }} /></div><p>{descriptions.get(match.name) || 'A perspective worth exploring.'}</p><details className="match-why"><summary>Why this match?</summary><div className="match-why-content"><p className="match-why-intro">{evidence ? (closest.some((item) => item.difference <= 1) ? `You seem to share these instincts with ${match.name}:` : `These are the closest points of connection between your answers and ${match.name}:`) : `Your answer patterns are similar to the perspective we associate with ${match.name}.`}</p>{closest.map((item) => <div className="match-why-item" key={item.question}><strong>{item.statement}</strong><span>You {answerInWords(item.userAnswer)}. This sits close to the perspective associated with {match.name}.</span></div>)}{contrast && <><p className="match-why-label">A PLACE YOU MAY SEE THINGS DIFFERENTLY</p><div className="match-why-item"><strong>{contrast.statement}</strong><span>You {answerInWords(contrast.userAnswer)}. This is one point where your view differs from our reading of {match.name}’s work.</span></div></>}<p className="match-why-footnote">This is an interpretation of the thinker’s work, not an answer they personally gave to the quiz.</p></div></details><a className="match-feedback-link" href={feedbackUrl(match.name)} target="_blank" rel="noreferrer">Flag a possible misinterpretation ↗</a>{readings.length > 0 && <div className="match-reading"><span>READ NEXT</span>{readings.map((work) => <div key={work.title}><strong>{work.title}</strong><small>{work.note}</small><a href={`https://books.google.com/books?q=${encodeURIComponent(`${work.title} ${match.name}`)}`} target="_blank" rel="noreferrer">Find a copy ↗</a></div>)}</div>}</div></article>; })}</div>
        </div>
        <div className="results-footer"><p>People are more than a score. Let this be a starting point for your own questions.</p><button className="secondary-button" onClick={handleReset}>← Start again</button></div>{notice && <p className="notice" role="status">{notice}</p>}
      </section>}

      <footer className="site-footer"><span className="footer-brand"><img src={`${process.env.PUBLIC_URL}/socratic-spectrum-mark.svg`} alt="" /> SOCRATIC SPECTRUM</span><button className="footer-method-link" onClick={() => { setScreen('method'); setResults(null); }}>How matching works</button><a className="footer-feedback-link" href={FEEDBACK_URL} target="_blank" rel="noreferrer">Report a mismatch or interpretation issue ↗</a><span>Curiosity before certainty.</span></footer>
    </main>
  );
}

export default App;
