// Invented names for small shops, by trade: English and, for most, the same name in Telugu script as local boards write it.
// None is a known brand or chain. Common family, deity and river names are used the way thousands of small shops use them, so a real
// shop somewhere may share one; none was copied from map data. `node pipeline/buildings_names.mjs` checks the list.
// Order inside a trade matters: the first ones are the most typical, so a small atlas can take the first few of each trade.
import type { Trade } from './styles.ts'

export interface ShopName { en: string; te: string; sub?: string; trade: Trade }

const Z = '\u200c'                                            // keeps two letters apart: ఫుట్‌వేర్, not ఫుట్వేర్
const RAW: Record<Trade, string[]> = {
  tiffin: [
    'Sri Vinayaka Tiffins|శ్రీ వినాయక టిఫిన్స్|Idli  Dosa  Vada  Poori', 'Nanamma Tiffins|నానమ్మ టిఫిన్స్|Pure Veg', 'Sri Raghavendra Tiffins|శ్రీ రాఘవేంద్ర టిఫిన్స్', 'Godavari Tiffin Centre|గోదావరి టిఫిన్ సెంటర్',
    'Pesarattu Point|పెసరట్టు పాయింట్|Upma Pesarattu  Ginger Tea', 'Balaji Tiffins|బాలాజీ టిఫిన్స్', 'Udayam Tiffins|ఉదయం టిఫిన్స్|Open 6 am', 'Sri Krishna Tiffin House|శ్రీ కృష్ణ టిఫిన్ హౌస్',
    'Dosa Darbar|దోశ దర్బార్|40 Varieties', 'Nethi Idli|నేతి ఇడ్లీ|Ghee Karam Idli', 'Annapurna Mess|అన్నపూర్ణ మెస్|Meals Ready', 'Curry Point|కర్రీ పాయింట్|Curries  Rice  Pappu', 'Padma Tiffins|పద్మ టిఫిన్స్', 'Hot Hot Bajji|వేడి వేడి బజ్జీ|Mirchi Bajji  Punugulu',
  ],
  biryani: [
    'Golconda Dum Biryani|గోల్కొండ దమ్ బిర్యానీ|Mutton  Chicken  Haleem', 'Nizam Darbar|నిజాం దర్బార్|Family Restaurant', 'Zaiqa Biryani House|జైకా బిర్యానీ హౌస్|Dine In  Parcel', 'Shahi Handi|షాహీ హండీ|Hyderabadi Biryani', 'Deccan Dum|దక్కన్ దమ్|Biryani & Kebabs',
    'Potlam Biryani|పొట్లం బిర్యానీ', 'Al Noor Biryani Centre|అల్ నూర్ బిర్యానీ సెంటర్', 'Telangana Ruchulu|తెలంగాణ రుచులు|Natukodi  Biryani', 'Matka Biryani|మట్కా బిర్యానీ|Single  Family Pack', 'Mamidi Thota Kunda Biryani|మామిడి తోట కుండ బిర్యానీ',
    'Biryani Adda|బిర్యానీ అడ్డా|Student Offer', 'Nawabi Zafran|నవాబీ జాఫ్రాన్|Mandi  Biryani',
  ],
  restaurant: [
    'Rayalaseema Vantillu|రాయలసీమ వంటిల్లు|Ragi Sangati  Natukodi', 'Vindu Bhojanam|విందు భోజనం|Andhra Meals', 'Coastal Curry House|కోస్టల్ కర్రీ హౌస్|Fish  Prawns  Crab', 'Tandoori Lane|తందూరి లేన్|North Indian  Chinese', 'Red Chilli Family Restaurant|రెడ్ చిల్లీ ఫ్యామిలీ రెస్టారెంట్|A/C',
    'Arati Aaku|అరటి ఆకు|Pure Veg Meals', 'Konaseema Kitchen|కోనసీమ కిచెన్', 'Silver Spoon Multi Cuisine|సిల్వర్ స్పూన్|Multi Cuisine Restaurant', 'Full Local|ఫుల్ లోకల్|Food Court', 'Wok & Roll Express||Chinese Fast Food', 'Palle Ruchi|పల్లె రుచి|Village Style Food',
    'Mandi Mehfil|మండీ మెహఫిల్|Arabian Mandi', 'Green Leaf Veg|గ్రీన్ లీఫ్|Pure Veg Restaurant', 'Bhimavaram Bhojanam|భీమవరం భోజనం', 'Punjabi Rasoi|పంజాబీ రసోయి|Paratha  Lassi',
  ],
  cafe: [
    'Filter Kaapi Katta|ఫిల్టర్ కాపీ కట్ట|Since Morning', 'Brew & Byte||Coffee  Wi-Fi', 'Cafe Neem Tree|కేఫ్ నీమ్ ట్రీ', 'Lake View Coffee|లేక్ వ్యూ కాఫీ', 'The Granite Cup||Coffee Roasters', 'Muggu Cafe|ముగ్గు కేఫ్', 'Cup of Sun||Cafe & Bakes', 'Katta Coffee House|కట్ట కాఫీ హౌస్', 'Bean Bazaar|బీన్ బజార్', 'Monsoon Mug||All Day Cafe',
  ],
  bakery: [
    'Sri Lakshmi Bakery|శ్రీ లక్ష్మి బేకరీ|Cakes  Puffs  Biscuits', 'New Deccan Bakery|న్యూ దక్కన్ బేకరీ|Osmania Biscuits', 'Butter Crumb|బటర్ క్రంబ్|Birthday Cakes', 'Venkateshwara Bakery & Sweets|వెంకటేశ్వర బేకరీ & స్వీట్స్', 'Golden Oven|గోల్డెన్ ఓవెన్|Egg Puff  Dilpasand', 'Roshan Bakers|రోషన్ బేకర్స్',
    'Cake Corner|కేక్ కార్నర్|Eggless Cakes', 'Iyengar Style Bakery|అయ్యంగార్ స్టైల్ బేకరీ', 'Honey Bun Bakery|హనీ బన్ బేకరీ',
  ],
  sweets: [
    'Putharekula Illu|పూతరేకుల ఇల్లు|Atreyapuram Style', 'Sri Ganesh Sweets|శ్రీ గణేష్ స్వీట్స్|Pure Ghee Sweets', 'Bellam Mithai|బెల్లం మిఠాయి|Jaggery Sweets', 'Kaja Kendram|కాజా కేంద్రం|Kakinada Kaja', 'Mithai Mahal|మిఠాయి మహల్', 'Gayatri Home Foods|గాయత్రి హోమ్ ఫుడ్స్|Pickles  Sweets  Podis', 'Nethi Ariselu|నేతి అరిసెలు', 'Rasmalai Junction|రసమలై జంక్షన్',
  ],
  juice: [
    'Fresh Drop Juice Centre|ఫ్రెష్ డ్రాప్ జ్యూస్ సెంటర్|Fruit Juices  Shakes', 'Sri Sai Juice Centre|శ్రీ సాయి జ్యూస్ సెంటర్', 'Mango Mania|మ్యాంగో మేనియా|Shakes  Faluda', 'Cheruku Rasam|చెరుకు రసం|Sugarcane Juice', 'Royal Juice Corner|రాయల్ జ్యూస్ కార్నర్', 'Cool Point|కూల్ పాయింట్|Lassi  Soda  Buttermilk', 'Vitamin Street|విటమిన్ స్ట్రీట్|Cut Fruits  Juices', 'Goli Soda Point|గోలీ సోడా పాయింట్',
  ],
  icecream: ['Manchu Ice Creams|మంచు ఐస్ క్రీమ్స్', 'Kulfi Gully|కుల్ఫీ గల్లీ|Matka Kulfi', 'Snowdrop Ice Cream|స్నోడ్రాప్ ఐస్ క్రీమ్', 'Scoop Street|స్కూప్ స్ట్రీట్', 'Vennela Ice Cream Parlour|వెన్నెల ఐస్ క్రీమ్ పార్లర్', 'Falooda Factory|ఫాలూదా ఫ్యాక్టరీ'],
  tea: [
    'Irani Chai Adda|ఇరానీ చాయ్ అడ్డా|Chai  Osmania Biscuit', 'Sri Sai Tea Stall|శ్రీ సాయి టీ స్టాల్', 'Allam Tea|అల్లం టీ|Rs 15 Only', 'Chai Mitra|చాయ్ మిత్ర', 'Bellam Tea Point|బెల్లం టీ పాయింట్|Jaggery Tea', 'Dum Tea Corner|దమ్ టీ కార్నర్', 'Kulhad Chai|కుల్హడ్ చాయ్', 'Mitrulu Tea Point|మిత్రులు టీ పాయింట్', 'Tea Gadi|టీ గడి', 'Star Tea Stall|స్టార్ టీ స్టాల్',
  ],
  kirana: [
    'Sri Lakshmi Kirana & General Stores|శ్రీ లక్ష్మి కిరాణా & జనరల్ స్టోర్స్', 'Balaji Kirana Stores|బాలాజీ కిరాణా స్టోర్స్', 'Sai Ram Provisions|సాయి రామ్ ప్రొవిజన్స్', 'Mahalakshmi General Stores|మహాలక్ష్మి జనరల్ స్టోర్స్', 'Venkata Ramana Kirana|వెంకట రమణ కిరాణా', 'Sri Durga Kirana|శ్రీ దుర్గా కిరాణా',
    'Yadav Kirana & Milk|యాదవ్ కిరాణా & మిల్క్', 'Raju Kirana Shop|రాజు కిరాణా షాప్', 'Maruthi General Stores|మారుతి జనరల్ స్టోర్స్', 'New Bharat Provision Store|న్యూ భారత్ ప్రొవిజన్ స్టోర్', 'Rice & Dal Depot|బియ్యం & పప్పులు|Wholesale  Retail', 'Padmavathi Traders|పద్మావతి ట్రేడర్స్',
  ],
  supermarket: ['Nitya Super Market|నిత్య సూపర్ మార్కెట్|Fresh  Daily  Local', 'Intinti Super Market|ఇంటింటి సూపర్ మార్కెట్', 'Greenbasket Super Market|గ్రీన్ బాస్కెట్ సూపర్ మార్కెట్', 'Sampoorna Mart|సంపూర్ణ మార్ట్', 'Family Basket|ఫ్యామిలీ బాస్కెట్|Super Market', 'Santhosham Super Bazaar|సంతోషం సూపర్ బజార్', 'Daily Needs Mart|డైలీ నీడ్స్ మార్ట్'],
  fruit: ['Thaja Pandlu|తాజా పండ్లు|Fresh Fruits', 'Rythu Kuragayalu|రైతు కూరగాయలు|Farm Vegetables', 'Imran Fruits|ఇమ్రాన్ ఫ్రూట్స్', 'Sri Rama Fruits & Vegetables|శ్రీ రామ పండ్లు & కూరగాయలు', 'Green Thota|గ్రీన్ తోట|Vegetables  Leafy Greens', 'Kobbari Bondam|కొబ్బరి బోండాం|Tender Coconut'],
  meat: ['Goud Chicken Centre|గౌడ్ చికెన్ సెంటర్|Live  Dressed  Boneless', 'Al Habib Mutton Shop|అల్ హబీబ్ మటన్ షాప్|Halal', 'Natu Kodi Centre|నాటు కోడి సెంటర్|Country Chicken  Eggs', 'Sea Catch Fish Market|సీ క్యాచ్ ఫిష్ మార్కెట్|Fish  Prawns', 'Sri Mallikarjuna Chicken|శ్రీ మల్లికార్జున చికెన్', 'Bismillah Chicken Shop|బిస్మిల్లా చికెన్ షాప్'],
  dairy: ['Gomatha Milk Point|గోమాత మిల్క్ పాయింట్|Milk  Curd  Ghee', 'Palle Palu|పల్లె పాలు|Farm Milk', 'Surabhi Dairy Parlour|సురభి డెయిరీ పార్లర్', 'Sri Krishna Milk Centre|శ్రీ కృష్ణ మిల్క్ సెంటర్', 'Nandana Ghee Store|నందన నెయ్యి స్టోర్'],
  pharmacy: [
    'Sri Sai Medicals|శ్రీ సాయి మెడికల్స్|Medical & General Stores', 'Aarogya Medical Hall|ఆరోగ్య మెడికల్ హాల్', 'Dhanvantari Pharmacy|ధన్వంతరి ఫార్మసీ|24 Hours', 'Sanjeevani Medicals|సంజీవని మెడికల్స్', 'Life Line Medical Stores|లైఫ్ లైన్ మెడికల్ స్టోర్స్', 'Vasavi Medicals|వాసవి మెడికల్స్',
    'Care Point Pharmacy|కేర్ పాయింట్ ఫార్మసీ|Free Home Delivery', 'New Jyothi Medicals|న్యూ జ్యోతి మెడికల్స్', 'Generic Mandulu|జెనరిక్ మందులు|Generic Medicines', 'Srinivasa Medical & General|శ్రీనివాస మెడికల్ & జనరల్',
  ],
  clinic: ['Sri Srinivasa Clinic|శ్రీ శ్రీనివాస క్లినిక్|General Physician', 'Chiranjeevi Child Clinic|చిరంజీవి చైల్డ్ క్లినిక్|Children & Vaccination', 'Pranavi Skin & Hair Clinic|ప్రణవి స్కిన్ & హెయిర్ క్లినిక్', 'Madhapur Bone & Joint Clinic|మాదాపూర్ బోన్ & జాయింట్ క్లినిక్', 'Aayush Homeo Clinic|ఆయుష్ హోమియో క్లినిక్', 'Navya Physiotherapy|నవ్య ఫిజియోథెరపీ', 'Kavya Women Clinic|కావ్య ఉమెన్ క్లినిక్'],
  dental: ['Chirunavvu Dental Care|చిరునవ్వు డెంటల్ కేర్|Root Canal  Braces', 'Muthyam Dental Clinic|ముత్యం డెంటల్ క్లినిక్', 'White Pearl Dental|వైట్ పెర్ల్ డెంటల్', 'Sai Smiles Dental Hospital|సాయి స్మైల్స్ డెంటల్ హాస్పిటల్', 'Tooth Tales||Family Dental Clinic'],
  lab: ['Surya Diagnostics|సూర్య డయాగ్నోస్టిక్స్|Blood Test  X-Ray  ECG', 'Accu Path Lab|అక్యూ పాత్ ల్యాబ్|Home Sample Collection', 'Sri Sai Diagnostic Centre|శ్రీ సాయి డయాగ్నోస్టిక్ సెంటర్', 'Nirnaya Labs|నిర్ణయ ల్యాబ్స్', 'Clear Scan Diagnostics|క్లియర్ స్కాన్ డయాగ్నోస్టిక్స్'],
  optician: ['Drishti Opticals|దృష్టి ఆప్టికల్స్|Free Eye Test', 'Nayana Opticals|నయన ఆప్టికల్స్', 'Clear View Opticals|క్లియర్ వ్యూ ఆప్టికల్స్', 'Kanti Opticians|కంటి ఆప్టీషియన్స్', 'Sri Venkata Sai Opticals|శ్రీ వెంకట సాయి ఆప్టికల్స్'],
  salon: [
    'Style Zone Hair Salon|స్టైల్ జోన్ హెయిర్ సెలూన్|A/C  Gents', 'Sri Manjunatha Hair Cutting|శ్రీ మంజునాథ హెయిర్ కటింగ్|Saloon', 'New Look Mens Parlour|న్యూ లుక్ మెన్స్ పార్లర్', 'Swapna Beauty Parlour|స్వప్న బ్యూటీ పార్లర్|Ladies Only', 'Raja Hair Dressers|రాజా హెయిర్ డ్రెస్సర్స్', 'Scissor Story||Unisex Salon',
    'Lavanya Ladies Beauty Care|లావణ్య లేడీస్ బ్యూటీ కేర్|Bridal Make-up', 'Venkatesh Hair Salon|వెంకటేష్ హెయిర్ సెలూన్', 'Mirror Mirror||Hair & Beauty', 'City Cuts Unisex Salon|సిటీ కట్స్',
  ],
  spa: ['Prashanthi Ayurvedic Spa|ప్రశాంతి ఆయుర్వేదిక్ స్పా', 'Lotus Pond Spa|లోటస్ పాండ్ స్పా', 'Santhi Foot Spa|శాంతి ఫుట్ స్పా', 'Sandal & Stone||Wellness Spa'],
  gym: ['Bheema Fitness|భీమ ఫిట్{Z}నెస్|Gym  Cardio  Zumba', 'Loha Gym|లోహా జిమ్|Mens  Ladies', 'Sri Hanuman Gym|శ్రీ హనుమాన్ జిమ్', 'Sweat Republic||Strength  Cardio', 'Surya Yoga Kendram|సూర్య యోగా కేంద్రం', 'Rock Fort Gym|రాక్ ఫోర్ట్ జిమ్'],
  mobile: [
    'Sai Mobiles|సాయి మొబైల్స్|Sales  Service  Recharge', 'Hello Mobile World|హలో మొబైల్ వరల్డ్', 'Ravi Cell Point|రవి సెల్ పాయింట్|Repair in 30 Minutes', 'Cover Hut Mobiles|కవర్ హట్ మొబైల్స్|Covers  Glass  Chargers', 'Sri Balaji Communications|శ్రీ బాలాజీ కమ్యూనికేషన్స్', 'Smart Zone Mobiles|స్మార్ట్ జోన్ మొబైల్స్',
    'Screen Doctor|స్క్రీన్ డాక్టర్|Mobile & Laptop Repair', 'Star Cell Care|స్టార్ సెల్ కేర్', 'Aisha Mobiles & Accessories|ఆయేషా మొబైల్స్', 'Tower Mobiles|టవర్ మొబైల్స్',
  ],
  electronics: ['Venkateshwara Electronics|వెంకటేశ్వర ఎలక్ట్రానిక్స్|TV  AC  Fridge', 'Vinay Home Appliances|వినయ్ హోమ్ అప్లయెన్సెస్', 'Digital Sangamam|డిజిటల్ సంగమం|Home Appliances', 'Cool Breeze AC Service|కూల్ బ్రీజ్ ఏసీ సర్వీస్', 'Sound & Vision||Audio  Video', 'Sri Rama Electronics|శ్రీ రామ ఎలక్ట్రానిక్స్'],
  computer: ['Byte Bazaar|బైట్ బజార్|Laptop Sales & Service', 'Sree Computers|శ్రీ కంప్యూటర్స్', 'Laptop Clinic|ల్యాప్{Z}టాప్ క్లినిక్|Chip Level Service', 'Net Point Internet|నెట్ పాయింట్ ఇంటర్నెట్|Online Applications', 'Techno Hub Computers|టెక్నో హబ్ కంప్యూటర్స్', 'CC Camera World|సీసీ కెమెరా వరల్డ్'],
  clothes: [
    'Sri Lakshmi Fashions|శ్రీ లక్ష్మి ఫ్యాషన్స్|Mens  Ladies  Kids', 'Trend Bazaar|ట్రెండ్ బజార్|Family Showroom', 'Rangoli Dress Materials|రంగోలి డ్రెస్ మెటీరియల్స్', 'Denim Darwaza||Jeans  Shirts  Tees', 'Kids Kingdom|కిడ్స్ కింగ్డమ్|Children Wear', 'Vastra Boutique|వస్త్ర బొటిక్', 'Urban Dhaga||Ethnic Wear',
    'Manasa Ladies Emporium|మానస లేడీస్ ఎంపోరియం', 'Gents Corner|జెంట్స్ కార్నర్|Readymade  Formals', 'Naveen Readymades|నవీన్ రెడీమేడ్స్', 'Sale Sale Sale|సేల్ సేల్ సేల్|Factory Outlet', 'Pattu & Prints|పట్టు & ప్రింట్స్',
  ],
  saree: ['Pochampally Pattu|పోచంపల్లి పట్టు|Handloom Sarees', 'Sri Padmavathi Silks|శ్రీ పద్మావతి సిల్క్స్', 'Kanchi Pattu Kendram|కంచి పట్టు కేంద్రం|Wedding Sarees', 'Gadwal Handlooms|గద్వాల్ హ్యాండ్లూమ్స్', 'Sampradaya Sarees|సంప్రదాయ శారీస్', 'Mangalya Vastram|మాంగల్య వస్త్రం|Bridal Silks', 'Cheerala Illu|చీరల ఇల్లు'],
  tailor: ['Raju Ladies Tailors|రాజు లేడీస్ టైలర్స్|Blouse  Dress  Falls', 'Perfect Fit Tailors|పర్ఫెక్ట్ ఫిట్ టైలర్స్|Suit Specialist', 'Srinivas Tailors|శ్రీనివాస్ టైలర్స్', 'Maggam Work Studio|మగ్గం వర్క్ స్టూడియో', 'New Fashion Tailors|న్యూ ఫ్యాషన్ టైలర్స్'],
  shoes: ['Padam Footwear|పాదం ఫుట్{Z}వేర్', 'Step In Shoes|స్టెప్ ఇన్ షూస్', 'Walkwell Footwear|వాక్{Z}వెల్ ఫుట్{Z}వేర్', 'Sole Mate||Shoes  Bags  Belts', 'City Footwear|సిటీ ఫుట్{Z}వేర్'],
  jewellery: ['Sri Mahalakshmi Jewellers|శ్రీ మహాలక్ష్మి జ్యువెలర్స్|Gold  Silver  Diamonds', 'Swarna Mahal|స్వర్ణ మహల్|Jewellers', 'Muthyala Haram|ముత్యాల హారం|Hyderabad Pearls', 'Bangaru Bhavan|బంగారు భవన్|916 Hallmark', 'One Gram Gold Point|వన్ గ్రామ్ గోల్డ్ పాయింట్', 'Gajula Dukanam|గాజుల దుకాణం|Bangles  Fancy'],
  gifts: ['Kanuka Gifts|కానుక గిఫ్ట్స్|Gifts  Toys  Fancy', 'Sri Durga Fancy Store|శ్రీ దుర్గా ఫ్యాన్సీ స్టోర్', 'Pelli Pandiri|పెళ్లి పందిరి|Wedding Return Gifts', 'Everything 99|అన్నీ 99|Any Item Rs 99', 'Memory Box||Gifts & Frames', 'Puja Samagri Store|పూజా సామగ్రి స్టోర్'],
  toys: ['Bommala Kottu|బొమ్మల కొట్టు|Toys & Games', 'Chinnari Toys|చిన్నారి టాయ్స్', 'Toy Tram||Toys  Cycles  Baby Care', 'Kondapalli Bommalu|కొండపల్లి బొమ్మలు'],
  sports: ['Champion Sports|ఛాంపియన్ స్పోర్ట్స్|Bats  Shuttles  Jerseys', 'Boundary Line Sports|బౌండరీ లైన్ స్పోర్ట్స్', 'Kreeda Sports|క్రీడా స్పోర్ట్స్', 'Smash Point||Badminton  Tennis'],
  books: ['Saraswathi Book Stall|సరస్వతి బుక్ స్టాల్|Books  Stationery', 'Aksharam Books|అక్షరం బుక్స్', 'Vidya Stationery|విద్యా స్టేషనరీ', 'Second Page||Old & New Books', 'Student Book Centre|స్టూడెంట్ బుక్ సెంటర్'],
  print: ['Sai Photostat|సాయి ఫోటోస్టాట్|Print  Scan  Lamination', 'Sri Vani Printers|శ్రీ వాణి ప్రింటర్స్|Wedding Cards  Flex', 'Quick Print Point|క్విక్ ప్రింట్ పాయింట్', 'Digital Flex World|డిజిటల్ ఫ్లెక్స్ వరల్డ్', 'Online Seva Point|ఆన్{Z}లైన్ సేవా పాయింట్|Applications  Prints'],
  photo: ['Sri Chitra Digital Studio|శ్రీ చిత్ర డిజిటల్ స్టూడియో|Passport Photos', 'Click Studio|క్లిక్ స్టూడియో', 'Kalyana Photography|కళ్యాణ ఫోటోగ్రఫీ', 'Suresh Photo Studio|సురేష్ ఫోటో స్టూడియో'],
  hardware: ['Sri Balaji Hardware & Electricals|శ్రీ బాలాజీ హార్డ్{Z}వేర్ & ఎలక్ట్రికల్స్', 'Vishwakarma Hardware|విశ్వకర్మ హార్డ్{Z}వేర్', 'Ganga Sanitary & Pipes|గంగా శానిటరీ & పైప్స్', 'Durga Steel & Cement|దుర్గా స్టీల్ & సిమెంట్', 'New Bombay Plywood|న్యూ బాంబే ప్లైవుడ్', 'Mahaveer Electricals|మహావీర్ ఎలక్ట్రికల్స్'],
  paint: ['Rangula Harivillu|రంగుల హరివిల్లు|Paints  Wall Care', 'Colour Point Paints|కలర్ పాయింట్ పెయింట్స్', 'Sri Sai Paints & Hardware|శ్రీ సాయి పెయింట్స్ & హార్డ్{Z}వేర్'],
  tiles: ['Granite Mahal|గ్రానైట్ మహల్|Granite  Marble  Tiles', 'Sri Tirumala Tiles|శ్రీ తిరుమల టైల్స్', 'Floor Studio||Tiles  Sanitary  Taps', 'Marble Katta|మార్బుల్ కట్ట', 'Deccan Ceramics|దక్కన్ సిరామిక్స్'],
  furniture: ['Teak Home Furniture|టేక్ హోమ్ ఫర్నిచర్|Sofas  Cots  Dining', 'Sri Vishnu Furniture|శ్రీ విష్ణు ఫర్నిచర్', 'Sukha Nidra Mattresses|సుఖ నిద్ర|Mattresses  Pillows', 'Wood Katha||Solid Wood Furniture', 'Royal Sofa Works|రాయల్ సోఫా వర్క్స్|Repair  New', 'Mallika Furniture Mart|మల్లిక ఫర్నిచర్ మార్ట్'],
  interior: ['Griha Shobha Interiors|గృహ శోభ ఇంటీరియర్స్', 'Modular Mane||Kitchens & Wardrobes', 'Curtain Kala|కర్టెన్ కళ|Curtains  Blinds  Wallpaper', 'Nava Interiors|నవ ఇంటీరియర్స్', 'Sri Kala Glass & Plywood|శ్రీ కళా గ్లాస్ & ప్లైవుడ్'],
  lights: ['Velugu Lights|వెలుగు లైట్స్|LED  Fans  Chandeliers', 'Deepam Electricals|దీపం ఎలక్ట్రికల్స్', 'Jyothi Lights & Fans|జ్యోతి లైట్స్ & ఫ్యాన్స్', 'Bright House||Decorative Lights'],
  laundry: ['Tella Mallelu Dry Cleaners|తెల్ల మల్లెలు డ్రై క్లీనర్స్', 'Quick Wash Laundry|క్విక్ వాష్ లాండ్రీ|Wash  Fold  Iron', 'Sri Sai Dry Cleaners|శ్రీ సాయి డ్రై క్లీనర్స్', 'Istri Shop|ఇస్త్రీ షాప్|Ironing Rs 10', 'Bubble Lane Laundry|బబుల్ లేన్ లాండ్రీ'],
  travel: ['Sri Sai Tours & Travels|శ్రీ సాయి టూర్స్ & ట్రావెల్స్|Bus  Train  Flight', 'Yatra Mitra Travels|యాత్ర మిత్ర ట్రావెల్స్', 'Garuda Cabs|గరుడ క్యాబ్స్|Airport Drop', 'Tirumala Darshan Travels|తిరుమల దర్శన్ ట్రావెల్స్', 'Blue Window Holidays|బ్లూ విండో హాలిడేస్'],
  courier: ['Pavan Couriers|పవన్ కొరియర్స్|Domestic  International', 'Hamsa Courier & Cargo|హంస కొరియర్ & కార్గో', 'Vega Parcel Point|వేగ పార్సిల్ పాయింట్'],
  estate: ['Bhoomi Properties|భూమి ప్రాపర్టీస్|Flats  Plots  Rentals', 'Sri Nilayam Real Estate|శ్రీ నిలయం రియల్ ఎస్టేట్', 'Hitec Homes Consultancy|హైటెక్ హోమ్స్|To-Let  Sale', 'Sai Krupa Properties|సాయి కృప ప్రాపర్టీస్', 'Metro Plot Point|మెట్రో ప్లాట్ పాయింట్', 'Gruha Pravesham Realty|గృహ ప్రవేశం రియాల్టీ'],
  bank: ['Musi Valley Bank|మూసీ వ్యాలీ బ్యాంక్|Madhapur Branch', 'Kohinoor Peoples Bank|కోహినూర్ పీపుల్స్ బ్యాంక్|HITEC City Branch', 'Rythu Mitra Cooperative Bank|రైతు మిత్ర సహకార బ్యాంక్', 'Bank of Golconda|బ్యాంక్ ఆఫ్ గోల్కొండ|Kavuri Hills Branch', 'Pragathi Gold Loans|ప్రగతి గోల్డ్ లోన్స్', 'Eastern Ghats Bank|ఈస్టర్న్ ఘాట్స్ బ్యాంక్'],
  atm: ['ATM|ఏటీఎం|24 Hours', 'Musi Valley Bank ATM|మూసీ వ్యాలీ బ్యాంక్ ఏటీఎం', 'Cash Point ATM|క్యాష్ పాయింట్ ఏటీఎం', 'Kohinoor Peoples Bank ATM|కోహినూర్ బ్యాంక్ ఏటీఎం'],
  tutor: ['Vidyarthi Coaching Centre|విద్యార్థి కోచింగ్ సెంటర్|IIT  NEET  EAPCET', 'Code Gurukul|కోడ్ గురుకుల్|Java  Python  Testing', 'Pragna Tuitions|ప్రజ్ఞ ట్యూషన్స్|Classes 6 to 10', 'Bright Spoken English|బ్రైట్ స్పోకెన్ ఇంగ్లీష్', 'Natyanjali Dance School|నాట్యాంజలి డాన్స్ స్కూల్|Kuchipudi', 'Swara Sangeetha Academy|స్వర సంగీత అకాడమీ'],
  preschool: ['Chitti Chilakalu Play School|చిట్టి చిలకలు ప్లే స్కూల్|Nursery  LKG  UKG', 'Little Peacocks Preschool|లిటిల్ పీకాక్స్ ప్లే స్కూల్', 'Bala Vikas Play School|బాల వికాస్ ప్లే స్కూల్', 'Tiny Mango Tree||Preschool & Day Care', 'Puvvulu Day Care|పువ్వులు డే కేర్'],
  hostel: ['Sri Sai Mens Hostel|శ్రీ సాయి మెన్స్ హాస్టల్|A/C  Non A/C  Wi-Fi', 'Lakshmi Ladies Hostel|లక్ష్మి లేడీస్ హాస్టల్|Working Women', 'Srinivasa Boys Hostel|శ్రీనివాస బాయ్స్ హాస్టల్', 'Home Away Executive PG||2 & 3 Sharing', 'Sri Durga Women Hostel|శ్రీ దుర్గా ఉమెన్స్ హాస్టల్|Near Metro', 'Reddy Luxury Mens PG|రెడ్డి మెన్స్ హాస్టల్|3 Times Food', 'Krishnaveni Girls Hostel|కృష్ణవేణి గర్ల్స్ హాస్టల్'],
  garage: ['Anil Bike Service Centre|అనిల్ బైక్ సర్వీస్ సెంటర్', 'Baba Auto Garage|బాబా ఆటో గ్యారేజ్|All Cars', 'Sri Venkateshwara Automobiles|శ్రీ వెంకటేశ్వర ఆటోమొబైల్స్|Spare Parts', 'Quick Fix Two Wheeler Works|క్విక్ ఫిక్స్ బైక్ వర్క్స్', 'Star Car Wash|స్టార్ కార్ వాష్|Foam Wash  Polish', 'Mastan Denting & Painting|మస్తాన్ డెంటింగ్ & పెయింటింగ్'],
  tyres: ['Chakram Tyres|చక్రం టైర్స్|Alignment  Balancing', 'Sai Puncture Shop|సాయి పంక్చర్ షాప్|Tubeless', 'Highway Tyre Point|హైవే టైర్ పాయింట్', 'Rolling Rubber||Tyres & Alloys'],
  bikes: ['Veera Motors|వీర మోటార్స్|Two Wheeler Showroom', 'Second Gear Bikes|సెకండ్ గేర్ బైక్స్|Buy  Sell  Exchange', 'Pedal Point Cycles|పెడల్ పాయింట్ సైకిల్స్', 'Rider Mart Helmets|రైడర్ మార్ట్|Helmets  Jackets', 'Current Bandi EV|కరెంట్ బండి|Electric Scooters'],
  cars: ['Sri Sai Cars|శ్రీ సాయి కార్స్|Used Cars  Finance', 'Pre Loved Motors||Certified Used Cars', 'Raja Car Decors|రాజా కార్ డెకార్స్|Seat Covers  Stereo', 'Ambari Motors|అంబారీ మోటార్స్', 'Deccan Wheels|దక్కన్ వీల్స్|Sales & Service'],
  pets: ['Kukka Pilla Pet Shop|కుక్క పిల్ల పెట్ షాప్|Food  Grooming', 'Paws & Tails Clinic||Vet  Vaccination', 'Aquarium World|అక్వేరియం వరల్డ్|Fish  Birds', 'Mitra Pet Clinic|మిత్ర పెట్ క్లినిక్'],
  florist: ['Pula Angadi|పూల అంగడి|Garlands  Bouquets', 'Mallepulu Flowers|మల్లెపూలు ఫ్లవర్స్', 'Banthi Flower Decorators|బంతి ఫ్లవర్ డెకరేటర్స్'],
  wine: ['Durga Wines|దుర్గా వైన్స్|Beer  Wine  Liquor', 'Sri Lakshmi Wines|శ్రీ లక్ష్మి వైన్స్', 'Highway Wines|హైవే వైన్స్', 'Rock Side Wines|రాక్ సైడ్ వైన్స్'],
  bar: ['Neelam Bar & Restaurant|నీలం బార్ & రెస్టారెంట్|A/C  Permit Room', 'Seven Rocks Kitchen & Bar||Rooftop', 'Silver Star Bar & Restaurant|సిల్వర్ స్టార్ బార్ & రెస్టారెంట్', 'Hops on Granite||Brewpub', 'Sri Chandra Bar & Restaurant|శ్రీ చంద్ర బార్ & రెస్టారెంట్'],
  office: [
    'Kakatiya Tax Consultants|కాకతీయ ట్యాక్స్ కన్సల్టెంట్స్|GST  Income Tax', 'Lakshya Software Solutions|లక్ష్య సాఫ్ట్{Z}వేర్ సొల్యూషన్స్', 'Raghava Rao Advocates|రాఘవ రావు అడ్వకేట్స్', 'Suraksha Insurance Point|సురక్ష ఇన్సూరెన్స్ పాయింట్', 'Udyogam Placements|ఉద్యోగం ప్లేస్{Z}మెంట్స్|Jobs  Staffing', 'Vastu Lines Architects||Design Studio',
    'Bluestone Analytics||2nd Floor', 'Shubham Finance|శుభం ఫైనాన్స్', 'Videsh Visa Consultancy|విదేశ్ వీసా కన్సల్టెన్సీ|Student Visa', 'Neer Tech Services|నీర్ టెక్ సర్వీసెస్', 'Orbit Desk Coworking||Desks  Cabins', 'Srishti Constructions|సృష్టి కన్{Z}స్ట్రక్షన్స్',
  ],
  closed: ['To Let|అద్దెకు ఇవ్వబడును|Contact Owner', 'Shop for Rent|షాపు అద్దెకు కలదు', 'Commercial Space for Lease|కమర్షియల్ స్పేస్ అద్దెకు', 'Opening Shortly|త్వరలో ప్రారంభం'],
}

export const SHOP_NAMES: readonly ShopName[] = (Object.keys(RAW) as Trade[]).flatMap(trade => RAW[trade].map(s => {
  const [en, te = '', sub] = s.replaceAll('{Z}', Z).split('|')
  return sub ? { en, te, sub, trade } : { en, te, trade }
}))

const BY = new Map<string, ShopName[]>()
for (const n of SHOP_NAMES) { const l = BY.get(n.trade); if (l) l.push(n); else BY.set(n.trade, [n]) }
/** All names of one trade, most typical first. */
export const namesOf = (trade: Trade): readonly ShopName[] => BY.get(trade) ?? BY.get('kirana')!
/** A name for a shopfront; the same seed always gives the same name. */
export function shopName(trade: Trade, seed: number): ShopName {
  const l = namesOf(trade)
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16
  return l[(h >>> 0) % l.length]
}
