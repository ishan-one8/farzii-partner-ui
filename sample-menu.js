// The kitchens on the sample street. Names, menus and prices are made up.
export const shops=[
    {id: 'udupi', name: 'Udupi Corner', address: '12 Main Road', cuisines: ['South Indian', 'Local kitchen'], prepMinutes: 20, lat: 12.9345, lng: 77.627,items:[
        {id: 'biryani', name: 'Chicken Biryani', veg: false, category: 'Biryani', portions: [{id: 'half', name: 'Half', price: 180}, {id: 'full', name: 'Full', price: 300}], addonGroups: [{id: 'extras', name: 'Extras', min: 0, max: 1, options: [{id: 'egg', name: 'Boiled Egg', price: 20}]}], image: 'media/food/chicken-biryani.webp'},
        {id: 'dosa', name: 'Masala Dosa', price: 120, veg: true, category: 'Dosa', description: 'Crisp dosa, potato inside, two chutneys'},
        {id: 'thali', name: 'Special Thali', price: 450, veg: true, category: 'Meals', image: 'media/food/veg-thali.webp'},
        {id: 'vada', name: 'Medu Vada', price: 60, veg: true, category: 'Snacks'}
    ]},
    {id: 'dum-house', name: 'Dum House', address: '20 5th Block, Koramangala', cuisines: ['Biryani', 'North Indian'], prepMinutes: 25, lat: 12.9352, lng: 77.6295,items:[
        {id: 'cb', name: 'Chicken Dum Biryani', veg: false, category: 'Biryani', description: 'Slow-cooked in a sealed pot, with raita', portions: [{id: 'half', name: 'Half', price: 179}, {id: 'full', name: 'Full', price: 289}], addonGroups: [{id: 'extras', name: 'Extras', min: 0, max: 2, options: [{id: 'egg', name: 'Boiled egg', price: 20}, {id: 'raita', name: 'Extra raita', price: 25}]}], image: 'media/food/chicken-biryani.webp'},
        {id: 'mb', name: 'Mutton Biryani', price: 329, veg: false, category: 'Biryani', description: 'Tender mutton, long-grain rice', image: 'media/food/mutton-biryani.webp'},
        {id: 'eb', name: 'Egg Biryani', price: 169, veg: false, category: 'Biryani', description: 'Two eggs, fried onions, mint', image: 'media/food/egg-biryani.webp'},
        {id: 'vb', name: 'Veg Biryani', price: 159, veg: true, category: 'Biryani', description: 'Seasonal vegetables and saffron', image: 'media/food/veg-biryani.webp'},
        {id: 'c65', name: 'Chicken 65', price: 189, veg: false, category: 'Starters', description: 'Curry leaves and red chilli', image: 'media/food/chicken-65.webp'},
        {id: 'tik', name: 'Chicken Tikka', price: 229, veg: false, category: 'Starters', description: 'Off the charcoal, with green chutney', image: 'media/food/chicken-tikka.webp'}
    ]},
    {id: 'momo-gully', name: 'Momo Gully', address: '21 5th Block, Koramangala', cuisines: ['Momos', 'Chinese'], prepMinutes: 15, lat: 12.9388, lng: 77.6224,items:[
        {id: 'sm', name: 'Veg Steam Momos', price: 89, veg: true, category: 'Momos', description: 'Eight pieces with fiery red chutney', image: 'media/food/veg-steam-momos.webp'},
        {id: 'km', name: 'Kurkure Momos', price: 129, veg: true, category: 'Momos', description: 'Crunchy outside, paneer inside', image: 'media/food/paneer-kurkure-momos.webp'},
        {id: 'am', name: 'Afghani Momos', price: 149, veg: true, category: 'Momos', description: 'Creamy, peppery, very rich', image: 'media/food/paneer-afghani-momos.webp'},
        {id: 'pm', name: 'Peri Peri Momos', price: 139, veg: true, category: 'Momos', description: 'Tossed in peri peri', image: 'media/food/veg-peri-peri-momos.webp'},
        {id: 'hn', name: 'Hakka Noodles', price: 119, veg: true, category: 'Noodles', description: 'Wok-tossed with peppers', image: 'media/food/veg-hakka-noodles.webp'}
    ]},
    {id: 'bun-intended', name: 'Bun Intended', address: '22 5th Block, Koramangala', cuisines: ['Burgers', 'Sandwiches'], prepMinutes: 20, lat: 12.9322, lng: 77.6212,items:[
        {id: 'ch', name: 'Cheese Burger', price: 149, veg: true, category: 'Burgers', description: 'Double cheese, crisp patty', image: 'media/food/cheese-burger.webp'},
        {id: 'cr', name: 'Crunchy Chicken Burger', price: 179, veg: false, category: 'Burgers', description: 'Fried chicken, slaw, mayo', image: 'media/food/kfc-crunchy-burger.webp'},
        {id: 'mg', name: 'Malai Burger', price: 159, veg: true, category: 'Burgers', description: 'Creamy malai sauce', image: 'media/food/malai-burger.webp'},
        {id: 'sw', name: 'Grilled Cheese Sandwich', price: 99, veg: true, category: 'Sandwiches', description: 'Golden, gooey, simple', image: 'media/food/chij-sandwich.webp'},
        {id: 'cs', name: 'Chocolate Sandwich', price: 109, veg: true, category: 'Sandwiches', description: 'Dessert between two slices', image: 'media/food/chocolate-sandwich.webp'}
    ]},
    {id: 'slice-studio', name: 'Slice Studio', address: '23 5th Block, Koramangala', cuisines: ['Pizza', 'Italian'], prepMinutes: 22, lat: 12.9341, lng: 77.6293,items:[
        {id: 'tp', name: 'Tandoori Paneer Pizza', price: 239, veg: true, category: 'Pizza', description: 'Smoky paneer, onion, capsicum', portions: [{id: 'reg', name: 'Regular', price: 239}, {id: 'lar', name: 'Large', price: 399}], image: 'media/food/tandoor-paneer-pizza.webp'},
        {id: 'cp', name: 'Mini Corn Pizza', price: 149, veg: true, category: 'Pizza', description: 'Sweet corn and mozzarella', image: 'media/food/mini-corn-pizza.webp'},
        {id: 'mp', name: 'Malai Paneer Pizza', price: 269, veg: true, category: 'Pizza', description: 'White sauce, soft paneer', image: 'media/food/malai-paneer-pizza.webp'}
    ]},
    {id: 'roll-call', name: 'Roll Call', address: '24 5th Block, Koramangala', cuisines: ['Rolls', 'Street food'], prepMinutes: 12, lat: 12.9392, lng: 77.6238,items:[
        {id: 'pr', name: 'Paneer Roll', price: 119, veg: true, category: 'Rolls', description: 'Flaky paratha, mint chutney', image: 'media/food/paneer-roll.webp'},
        {id: 'mr', name: 'Manchurian Roll', price: 109, veg: true, category: 'Rolls', description: 'Saucy, spicy, messy', image: 'media/food/manchurian-roll.webp'},
        {id: 'cr', name: 'Cheese Roll', price: 129, veg: true, category: 'Rolls', description: 'Melty in the middle', image: 'media/food/cheese-roll.webp'},
        {id: 'ar', name: 'Aloo Roll', price: 79, veg: true, category: 'Rolls', description: 'The classic', image: 'media/food/aloo-roll.webp'}
    ]},
    {id: 'maa-ka-dabba', name: 'Maa Ka Dabba', address: '25 5th Block, Koramangala', cuisines: ['Home food', 'North Indian'], prepMinutes: 30, lat: 12.933, lng: 77.6203,items:[
        {id: 'pb', name: 'Paneer Butter Masala', price: 199, veg: true, category: 'Curries', description: 'Tomato, butter, cream', image: 'media/food/paneer-butter-masala.webp'},
        {id: 'dt', name: 'Dal Tadka', price: 129, veg: true, category: 'Curries', description: 'Yellow dal, garlic tempering', image: 'media/food/dal-tadka.webp'},
        {id: 'pp', name: 'Palak Paneer', price: 189, veg: true, category: 'Curries', description: 'Fresh spinach, soft paneer', image: 'media/food/palak-paneer.webp'},
        {id: 'ap', name: 'Aloo Paratha', price: 79, veg: true, category: 'Parathas', description: 'With curd and pickle', image: 'media/food/aloo-paratha.webp'},
        {id: 'jr', name: 'Jeera Rice', price: 99, veg: true, category: 'Rice', description: 'Fragrant and light', image: 'media/food/jira-rice.webp'}
    ]}
];
