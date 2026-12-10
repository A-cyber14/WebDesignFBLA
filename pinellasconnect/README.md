
# Pinellas Connect

2026–2027 FBLA Website Design Competition  
East Lake High School | District XII  
Competition Topic: Community Resource Website

## Project Overview

Pinellas Connect is a community resource website created to help
residents of Pinellas County, Florida, find local services, community
events, and emergency information in one place.

Our goal was to make community information easier to find by creating
a website that is organized, accessible, and easy to use. We also
focused on making the website visually appealing and compatible
with different devices.

## Live Website

https://webdesignfbla.vercel.app

## How to Run the Website

The website was built using HTML, CSS, and JavaScript without
any frameworks.

1. Download and extract the source code.
2. Open a terminal in the project folder.
3. Run the following command:

   ```bash
   python3 -m http.server 8000
   ```

4. Open http://localhost:8000 in your web browser.

An internet connection is recommended for features such as the
interactive map and online fonts.

## Website Pages

| Page | Description |
|---|---|
| Home | Introduces the website and helps users quickly find resources. |
| Resources | Allows users to search, filter, and save local resources. |
| Map | Shows resource locations on an interactive map and list. |
| Events | Shows upcoming community events and their information. |
| Saved | Allows users to view and print their saved resources. |
| Emergency | Provides emergency phone numbers and hurricane preparedness information. |
| About | Explains our development process, design choices, goals, and sources. |
| Contact | Includes a demonstration contact form that checks user input. |

## Technologies Used

- HTML5: Structure and content of the website
- CSS3: Colors, layouts, styling, and animations
- JavaScript: Search, filters, and interactive features
- Local Storage: Saving resources and user preferences
- Leaflet: Interactive map
- OpenStreetMap: Map data
- Vercel: Website hosting

## Project Structure

```text
pinellasconnect/
├── index.html
├── resources.html
├── map.html
├── events.html
├── saved.html
├── emergency.html
├── about.html
├── contact.html
├── css/
│   └── styles.css
├── js/
│   ├── data.js
│   ├── main.js
│   ├── maptools.js
│   ├── home.js
│   ├── resources.js
│   ├── map.js
│   ├── events.js
│   ├── saved.js
│   ├── about.js
│   └── contact.js
├── images/
└── README.md
```

All community resource and event information is stored in
`js/data.js`. This makes it easier to add, remove, or update
information without having to change multiple files.

## Design Choices

We chose an ocean theme because Pinellas County is surrounded
by water and is known for its beaches and coastal communities.
We used aqua and coral throughout the website to match this theme.

We kept the navigation bar, footer, buttons, colors, and fonts
consistent across the website. This helps users navigate between
pages without having to adjust to a different layout.

We also designed the website to work on computers, tablets,
and mobile devices so that more people can access it.

## Accessibility

We wanted our website to be accessible to people with different
needs and abilities. To help achieve this, we included the
following features:

- Adjustable text size
- High-contrast mode
- Reading highlights
- Adjustable reading spacing
- Keyboard navigation
- Visible keyboard focus indicators
- Screen reader support
- Reduced-motion support
- A list view as an alternative to the interactive map
- Saved accessibility preferences

Users can change their accessibility settings on any page,
and their preferences are saved in their browser.

## Measuring Success

We created several goals to measure how useful and easy to use
our website is:

- At least 90% of users can complete a given task.
- Users can find a resource in under 60 seconds.
- Users provide positive feedback about the website.
- The website receives strong accessibility and usability scores.

The website also keeps track of searches, saved resources,
and helpfulness votes in the user's browser.

More information about our goals and how we plan to measure
them can be found on the About page.

## Sources and Credits

- Background photo: "Sun light in the Underwater" by
  Mudasir Zainuddin, Wikimedia Commons (CC BY-SA 4.0)
- Hurricane Milton satellite image: NOAA and CSU/CIRA
- Interactive map: Leaflet and OpenStreetMap
- Fonts: Inter, Outfit, and Playfair Display
- Design research: Nielsen Norman Group and WCAG 2.2
- Emergency information: Pinellas County Emergency Management,
  National Hurricane Center, National Weather Service, FEMA,
  988 Lifeline, and First Contact 211
- The logo and icons were created for this project.

Additional sources and references can be found on the About page.

## Disclaimer

Pinellas Connect was created as a student project for the
2026–2027 FBLA Website Design competition.

The community resource listings, events, phone numbers, and
map locations use fictional data for demonstration purposes.
However, the emergency information comes from official sources.

The contact form is also a demonstration and does not
send messages.

This website is not affiliated with Pinellas County Government.
