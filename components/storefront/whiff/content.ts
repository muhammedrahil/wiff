import type { StaticImageData } from "next/image";
import customer01 from "@/assets/landing/customer-01.webp";
import customer02 from "@/assets/landing/customer-02.webp";
import customer03 from "@/assets/landing/customer-03.webp";
import customer04 from "@/assets/landing/customer-04.webp";
import customer05 from "@/assets/landing/customer-05.webp";
import customer06 from "@/assets/landing/customer-06.webp";
import customer07 from "@/assets/landing/customer-07.webp";
import customer08 from "@/assets/landing/customer-08.webp";
import customer09 from "@/assets/landing/customer-09.webp";
import customer10 from "@/assets/landing/customer-10.webp";
import customer11 from "@/assets/landing/customer-11.webp";
import customer12 from "@/assets/landing/customer-12.webp";
import customer13 from "@/assets/landing/customer-13.webp";
import customer14 from "@/assets/landing/customer-14.webp";
import customer15 from "@/assets/landing/customer-15.webp";
import customer16 from "@/assets/landing/customer-16.webp";
import customer17 from "@/assets/landing/customer-17.webp";
import customer18 from "@/assets/landing/customer-18.webp";

/**
 * Landing page copy, links and media, taken from the client's
 * "OG Whiff Landing Page" design. Edit text here; layout lives in the
 * section components.
 */

/** Button destinations. "Choose Your Bundle" opens the bundle page, configured from /admin. */
export const LANDING_LINKS = {
  customize: "/customize",
  bundle: "/bundle",
};

/** Header links shared by the landing and customize pages. */
export const SITE_NAVIGATION = [
  { label: "Home", href: "/" },
  { label: "Customize", href: "/customize" },
];

/** Customize page copy, from the client's "product page images" slides. */
export const CUSTOMIZE_COPY = {
  backLabel: "Back",
  title: "Your photo on a custom air freshener",
  intro:
    "Upload any photo, logo or moment. We print it on a custom air freshener that smells as good as it looks.",
  features: [
    "Double sided",
    "Sold & packaged individually",
    "Upload a photo of anything",
    "Volume discounts",
    "100% satisfaction guaranteed",
    "Over 500+ 5-star reviews",
  ],
  comparison: {
    whiff: [
      "100% satisfaction guaranteed",
      "Highest print quality available",
      "Design approval process",
      "Photos cropped by real people",
      "Volume discounts",
      "Sold & packaged individually",
    ],
    others: [
      "No returns or exchanges",
      "Low print quality (blurry/yellow)",
      "No design approval process",
      "Photos poorly cropped by AI",
      "No volume discounts",
      "Large minimum order quantity",
    ],
  },
} as const;

export type Review = {
  name: string;
  text: string;
  /** Out of 5; halves are allowed. */
  rating: number;
};

export type CustomerPhoto = { src: StaticImageData; alt: string };

export const HOW_IT_WORKS = [
  "Upload any photo you love, pick any shape you prefer",
  "Pick your natural scent that suits your vibe",
  "Hang it, gift it, feel it",
] as const;

export const WHY_CHOOSE_US = [
  "Customize any photo in any shape",
  "No minimum order quantity",
  "Different choices of fragrances",
  "Order fulfillment in just 16 hours",
  "Best image quality assured",
  "500+ repeated customers",
  "Fast shipping",
  "Supports D2B",
] as const;

/** The three cards beside the photo collage (slide 4). */
export const FEATURED_REVIEWS: Review[] = [
  { name: "Alex T", rating: 5, text: "Ordered one with my dog’s picture and now I’m obsessed!" },
  {
    name: "Sana A",
    rating: 5,
    text: "It’s more than an air freshener—it’s a memory I get to carry with me every day",
  },
  {
    name: "Jessica L.",
    rating: 4.5,
    text: "The print is super clear and the fragrance smells so good. Love it!",
  },
];

/** The review wall (slide 7), in its three columns. */
export const REVIEW_COLUMNS: Review[][] = [
  [
    {
      name: "Sana A",
      rating: 5,
      text: "It’s more than an air freshener, it’s a memory, I get to carry with me every day",
    },
    {
      name: "Sahil K",
      rating: 5,
      text: "I put my friend’s most embarrassing photo on an air freshener. He hasn’t spoken to me since. Worth every rupee.",
    },
    {
      name: "Inzi",
      rating: 5,
      text: "I made one with my brother's face and now he has to stare at himself every time he gets in my car. Revenge is sweet..",
    },
    { name: "Neha", rating: 5, text: "My car now smell so good" },
  ],
  [
    {
      name: "Rahil M",
      rating: 5,
      text: "Superb finishing and amazing fragrance. Definitely exceeded my expectations!",
    },
    {
      name: "Vaigha",
      rating: 5,
      text: "My dog passed away last year, so having his little face hanging in my car means more to me than I expected",
    },
    {
      name: "Naveen R",
      rating: 5,
      text: "My daughter saw it in my car and said, Why am I hanging from your mirror? Best reaction ever",
    },
    { name: "Meera", rating: 5, text: "Cute, classy and smells so good. Totally loved it!" },
    {
      name: "Jack Silver",
      rating: 5,
      text: "The whole process was so easy. I Uploaded my photo, picked a scent & that’s it. The finished product great",
    },
  ],
  [
    { name: "Muhsin P", rating: 5, text: "Super product! Fast delivery and excellent quality" },
    { name: "Lisa S", rating: 5, text: "Second order was a must! We loved the first one so much" },
    {
      name: "John Ader",
      rating: 5,
      text: "I hanged her just for fun, Now she doesn't allow me to remove it",
    },
    {
      name: "Sreehari",
      rating: 5,
      text: "Great quality and beautiful customization. Already planning my next order!",
    },
  ],
];

const photo = (src: StaticImageData, alt: string): CustomerPhoto => ({ src, alt });

/** Customer photos (slide 6), in the design's order. */
export const CUSTOMER_PHOTOS: CustomerPhoto[] = [
  photo(customer03, "Family photo air freshener hanging from a car mirror"),
  photo(customer12, "Custom logo air freshener hanging in a car"),
  photo(customer09, "Baby photo air freshener hanging in a car"),
  photo(customer04, "Hand holding a cut-out photo air freshener"),
  photo(customer14, "Cartoon character air freshener held against the sky"),
  photo(customer15, "Red car air freshener under a rear-view mirror"),
  photo(customer16, "Football player air fresheners in their pack"),
  photo(customer01, "Couple photo air freshener held in front of the couple"),
  photo(customer06, "Smiling customer holding his photo air freshener"),
  photo(customer10, "Jeep-shaped air freshener held in front of the jeep"),
  photo(customer11, "Vintage car air freshener held in front of the car"),
  photo(customer05, "Customer holding a full-body photo air freshener of himself"),
  photo(customer13, "Face cut-out air freshener held next to its owner"),
  photo(customer17, "Pet dog air freshener held near the dog"),
  photo(customer18, "Customer with his own portrait air freshener"),
  photo(customer02, "Group photo air freshener held at home"),
  photo(customer08, "Child photo air freshener held near the child"),
  photo(customer07, "Football club air freshener pack held in a car"),
];

/** The six photos beside the featured reviews (slide 4). */
export const COLLAGE_PHOTOS = {
  desk: photo(customer04, "Hand holding a cut-out photo air freshener"),
  jeep: photo(customer10, "Jeep-shaped air freshener held in front of the jeep"),
  child: photo(customer08, "Child photo air freshener held near the child"),
  couple: photo(customer01, "Couple photo air freshener held in front of the couple"),
  car: photo(customer11, "Vintage car air freshener held in front of the car"),
  logo: photo(customer12, "Custom logo air freshener hanging in a car"),
};
