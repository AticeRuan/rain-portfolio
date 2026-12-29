// Every drawing of Rain's that hides on the site: what it says, and how it is
// put together. Each stands in exactly one place, written next to it here; the
// order is that of the bag. The total is counted from this list.
export const doodles = [
  // the kitchen (home)
  { id: 'cactus-juggler', name: 'Juggling cactus', says: 'Rain doodled me. The juggling was my idea.' }, // the opening
  { id: 'cactus-guitar', name: 'Cactus with a ukulele', says: 'The kitchen owner doodled me mid-song. I never stopped.' }, // the opening
  { id: 'mask-framed', name: 'Painted mask', says: 'Painted by Rain with her boy. Now I get to watch over their little corner of the internet.' }, // on the wall at home
  { id: 'strawberry', name: 'Strawberries', says: 'Berry pleased to meet you! I grew from the kitchen owner’s pen.' }, // under the watering can
  { id: 'cactus-sombrero', name: 'Cactus in a sombrero', says: 'A little prickly, but excellent company. The boss around here doodled me.' }, // in the band
  { id: 'campervan', name: 'Campervan', says: 'Rain doodled me because she loves travelling. I’m always ready for the next adventure, even if I’ve never left this website.' }, // in the hills
  { id: 'icecream', name: 'Ice cream', says: 'My favourite human doodled me. Luckily, digital ice cream never melts.' }, // beside the pasta
  { id: 'pie', name: 'Pie', says: 'Freshly doodled by the chef. Not quite freshly baked.' }, // fresh out of the kitchen
  // the recipe book
  { id: 'cherries', name: 'Cherries', says: 'Life is sweeter in pairs. Our chief doodling officer agrees.' }, // contents
  { id: 'pomegranate', name: 'Pomegranate', says: 'Every seed was a little test of patience for the one holding the pen.' }, // ingredients
  // the pantry
  { id: 'cactus-llama', name: 'Cactus and piñata', says: 'An unlikely friendship, but we make it work. The human in charge doodled us together.' }, // on the floor before the drawers
  // the fridge
  { id: 'watermelon', name: 'Watermelon', says: 'Staying cool is my full-time job. Rain doodled me that way.' },
  { id: 'drink', name: 'Cold drink', says: 'Refreshing, but sadly undrinkable. Blame the chef’s paintbrush.' },
  { id: 'penguin', name: 'Penguin in the lupins', says: 'Who says penguins can’t enjoy flowers? The resident doodler gave me a whole patch.' }, // a magnet on the lower door
  // the coffee table
  { id: 'cake', name: 'Cake', says: 'All the sweetness, none of the calories. That’s how the cook doodles.' },
  { id: 'sheep', name: 'Sheep', says: 'Kia pai tō rā: have a good day! The kitchen owner doodled my best side.' },
  { id: 'letter-kiwi', name: 'Kiwi', says: 'Doodled by Rain. Proudly flightless.' },
]
export const byId = Object.fromEntries(doodles.map((d) => [d.id, d]))
