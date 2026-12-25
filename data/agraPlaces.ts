export type Place = {
  id: string; name: string; category: "Monument" | "Park" | "Market" | "Hidden gem";
  lat: number; lng: number; about: string; tip: string; bestTime: string;
  closedDay?: number; // 0 = Sunday
};
// Coordinates are APPROXIMATE. Check each on the ground before launch.
export const places: Place[] = [
  { id: "fort", name: "Agra Fort (Amar Singh Gate)", category: "Monument", lat: 27.1752, lng: 78.0215, about: "Mughal fort and palace complex.", tip: "Buy tickets only at the official counter or ASI website.", bestTime: "Early morning" },
  { id: "taj", name: "Taj Mahal (West Gate)", category: "Monument", lat: 27.1735, lng: 78.0378, about: "Shah Jahan’s marble mausoleum.", tip: "Carry little; bag rules are strict.", bestTime: "Sunrise", closedDay: 5 },
  { id: "park", name: "Shah Jahan Park", category: "Park", lat: 27.1742, lng: 78.0285, about: "Green stretch between the fort and the Taj.", tip: "A shady place to rest.", bestTime: "Morning" },
  { id: "subhash", name: "Subhash Bazaar", category: "Market", lat: 27.1826, lng: 78.0165, about: "Busy cloth market near Jama Masjid.", tip: "Agree a price before buying.", bestTime: "Late morning" },
  { id: "lohar", name: "Lohar Gali", category: "Hidden gem", lat: 27.1855, lng: 78.0150, about: "Old market lane.", tip: "Lanes are narrow; watch for scooters.", bestTime: "Late morning" },
  { id: "masjid", name: "Jama Masjid", category: "Monument", lat: 27.1822, lng: 78.0180, about: "17th-century congregational mosque.", tip: "Cover shoulders and knees; remove shoes.", bestTime: "Outside prayer times" },
  { id: "mehtab", name: "Mehtab Bagh", category: "Park", lat: 27.1800, lng: 78.0420, about: "Garden facing the Taj across the Yamuna.", tip: "Reaching it from the fort needs a ride over a bridge.", bestTime: "Sunset" },
];
