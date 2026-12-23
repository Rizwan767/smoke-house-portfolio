// Synthetic seed data: no production inventory or customer information.
export const CATALOG_VERSION = 'portfolio-v1';
export const DEFAULT_SECTIONS = [
  {id:'sec-home', name:'Home Goods', icon:'Sparkles', description:'Everyday home essentials', subsections:['Studio','Everyday']},
  {id:'sec-desk', name:'Desk Accessories', icon:'Layers', description:'Organized and practical workspaces', subsections:['Essentials','Studio']},
  {id:'sec-storage', name:'Storage', icon:'Package', description:'Simple storage solutions', subsections:['Everyday','Essentials']}
];
const sample = (id, name, sectionId, subsection, sizes, description, badge = '', inStock = true) => ({
  id, name, sectionId, sectionName: DEFAULT_SECTIONS.find(s => s.id === sectionId).name,
  subsection, customSubsection: '', size: sizes[0].size, price: sizes[0].price,
  sizes, description, badge, inStock, image: ''
});
export const INITIAL_PRODUCTS = [
  sample('demo-1','Ceramic Mug','sec-home','Studio',[{size:'250 ml',price:249},{size:'400 ml',price:349}],'A minimal ceramic cup in two sizes.','Bestseller'),
  sample('demo-2','Glass Water Bottle','sec-home','Everyday',[{size:'500 ml',price:399},{size:'750 ml',price:499}],'A reusable glass water bottle.'),
  sample('demo-3','Notebook','sec-desk','Essentials',[{size:'A5',price:149},{size:'A4',price:229}],'A lined notebook for your daily notes.','New Arrival'),
  sample('demo-4','Desk Organizer','sec-desk','Studio',[{size:'Standard',price:599}],'A compact desktop organizer.'),
  sample('demo-5','Storage Basket','sec-storage','Everyday',[{size:'Small',price:349},{size:'Large',price:649}],'Versatile storage for small items.'),
  sample('demo-6','Cable Organizer','sec-desk','Essentials',[{size:'Set of 3',price:129},{size:'Set of 6',price:219}],'Keep your desk cables tidy.'),
  sample('demo-7','Stackable Tray','sec-storage','Essentials',[{size:'Standard',price:299}],'Simple stackable storage tray.','',false),
  sample('demo-8','Coaster Set','sec-home','Studio',[{size:'Set of 4',price:199}],'Protect surfaces with a simple coaster set.')
];
export const DEFAULT_SHOP_SETTINGS = {
  shopName:'Smoke House Portfolio', tagline:'Storefront and inventory demo',
  phone:'', whatsapp:'', cleanWhatsApp:'', address:'', googleMapsUrl:'',
  hours:'Demo only', currencySymbol:'₹', deliveryNotes:'No real orders or payments', upiId:''
};
export const PRODUCT_BADGES = ['', 'Bestseller', 'New Arrival', 'Top Rated', 'Premium'];
export const IMAGE_PRESETS = [];
