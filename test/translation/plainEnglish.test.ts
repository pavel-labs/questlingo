import { describe, expect, it } from 'vitest';
import { toModernEnglish } from '../../src/main/translation/english/dialect';
import { explainIdioms } from '../../src/main/translation/english/idioms';
import { simplifyTitles } from '../../src/main/translation/english/titles';
import {
  correctFantasyWords,
  replaceFantasyWords,
} from '../../src/main/translation/fantasy/fantasy';

describe('toModernEnglish', () => {
  it.each([
    ['Ye best be careful in them woods, lad.', 'You should be careful in those woods, lad.'],
    [
      "I'll be needin' a wee bit o' help with me forge.",
      "I'll be needing a little bit of help with my forge.",
    ],
    ['What bringeth thee to my tower, child?', 'What brings you to my tower, child?'],
    ['Nay, I have seen naught of thy friend.', 'No, I have seen nothing of your friend.'],
    ["Dunno what yer talkin' about.", "Don't know what you are talking about."],
    ['Arr, the sea be rough today, matey.', 'The sea is rough today, friend.'],
    ['W-what? Nooo!', 'What? No!'],
    ['Hahaha, I know ... a great deal.', 'Haha, I know ... a great deal.'],
    ['Me want shiny axe.', 'I want shiny axe.'],
  ])('%s', (text, expected) => {
    expect(toModernEnglish(text)).toBe(expected);
  });

  it.each([
    'Bring me my axe.',
    'His wit is sharp.',
    'Ken is waiting for you at the mountain.',
    'Tell them stories about the war.',
    'Beneath the old oak you will find my teeth.',
  ])('leaves "%s" unchanged', (text) => {
    expect(toModernEnglish(text)).toBe(text);
  });
});

describe('explainIdioms', () => {
  it.each([
    ['Hail, traveler!', 'Greetings, traveler!'],
    ['Watch your step down there.', 'Be careful down there.'],
    ["I don't trust him as far as I can throw him.", "I don't trust him at all."],
    ["You've got some nerve showing your face around here.", 'How dare you come here!'],
    ['Well, get lost, stranger!', 'Well, go away, stranger!'],
    ['They got lost in the forest.', 'They got lost in the forest.'],
    ['Meet me behind the tavern.', "Let's meet behind the tavern."],
    ['What is the meaning of this?!', 'What is going on here?'],
    ['Screw this guard duty.', 'To hell with this guard duty.'],
    ['A shady guy waits in a shady grove.', 'A suspicious guy waits in a shady grove.'],
    ['Care to join me?', 'Do you want to join me?'],
    ['Just passing through.', 'I am just passing through.'],
    ['Still looking for it?', 'Are you still looking for it?'],
    ['Here lies Telban.', 'Telban is buried here.'],
    ['Nasty beasts, they are.', 'They are nasty beasts.'],
    ['Yes, they are.', 'Yes, they are.'],
  ])('%s', (text, expected) => {
    expect(explainIdioms(text)).toBe(expected);
  });
});

describe('simplifyTitles', () => {
  it.each([
    ['Return to Guard Bo in Qeynos.', 'Return to the guard Bo in Qeynos.'],
    ['Done. Innkeeper Olga waits.', 'Done. The tavern owner Olga waits.'],
    ['Talk to the Merchant Novak.', 'Talk to the merchant Novak.'],
    ['The High Priest Malakar is dead.', 'The high priest Malakar is dead.'],
    ['The Qeynos Guard sent me.', 'The Qeynos Guard sent me.'],
    ['Ask Guard Captain Smith.', 'Ask Guard Captain Smith.'],
    ['Go to Merchant Quarter.', 'Go to Merchant Quarter.'],
  ])('%s', (text, expected) => {
    expect(simplifyTitles(text)).toBe(expected);
  });
});

describe('replaceFantasyWords', () => {
  it.each([
    ['Slay the drake that nests atop the cliff.', 'Slay the dragon that nests atop the cliff.'],
    ['An ancient ward protects the tomb.', 'An ancient magic barrier protects the tomb.'],
    ['The strange brew smells.', 'The strange potion smells.'],
    ['Two old hags and a worg.', 'Two old witches and a huge wolf.'],
    ['Rogues hide in Stormhold Keep.', 'Thieves hide in Stormhold Fortress.'],
    ['Take it to the king.', 'Deliver it to the king.'],
    ['Open the chest!', 'Open the wooden chest!'],
    ['I need twenty pieces of gold.', 'I need twenty gold coins.'],
    ['This is dwarven steel.', 'This is steel of the dwarves.'],
  ])('%s', (text, expected) => {
    expect(replaceFantasyWords(text, 'ru')).toBe(expected);
  });

  it.each([
    'Keep the secrets they keep.',
    'The guards keep the gate.',
    'Mount your horses!',
    'The wolves ward off strangers.',
    'An arrow hit him in the chest.',
    'The captain is at the helm.',
    'The kitchen staff is lazy.',
    'Take the road to the village.',
    'Take her back to the village.',
    'The Foaming Flask is closed.',
    'The treasure chest is empty.',
  ])('leaves "%s" unchanged', (text) => {
    expect(replaceFantasyWords(text, 'ru')).toBe(text);
  });

  it('depends on the language', () => {
    expect(replaceFantasyWords('The caravans left.', 'ru')).toBe('The caravans left.');
    expect(replaceFantasyWords('The caravans left.', 'pl')).toBe('The wagons left.');
  });
});

describe('correctFantasyWords', () => {
  it('removes what was added', () => {
    expect(correctFantasyWords('Деревянный сундук пуст.', 'The chest is empty.', 'ru')).toBe(
      'Сундук пуст.',
    );
    expect(correctFantasyWords('Деревянный сундук пуст.', 'The wooden chest is empty.', 'ru')).toBe(
      'Деревянный сундук пуст.',
    );
  });

  it('replaces the wrong word in the same form', () => {
    expect(correctFantasyWords('Скипетры и баннеры.', 'Staffs and banners.', 'ru')).toBe(
      'Посохи и стяги.',
    );
    expect(correctFantasyWords('Zehn Drachenwaagen.', 'Ten dragon scales.', 'de')).toBe(
      'Zehn Drachenschuppen.',
    );
  });

  it('can replace one word with two', () => {
    expect(correctFantasyWords('Привет, авантюрист!', 'Hello, adventurer!', 'ru')).toBe(
      'Привет, искатель приключений!',
    );
  });

  it('needs the English word', () => {
    expect(correctFantasyWords('Скипетр короля.', "The king's scepter.", 'ru')).toBe(
      'Скипетр короля.',
    );
  });
});
