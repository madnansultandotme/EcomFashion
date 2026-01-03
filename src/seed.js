require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./domain/models/User');
const Category = require('./domain/models/Category');
const Product = require('./domain/models/Product');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user (passwordHash will be hashed by pre-save hook)
    await User.create({
      name: 'Admin User',
      email: 'admin@store.com',
      passwordHash: 'admin123',  // Plain text - model will hash it
      role: 'admin',
      isActive: true
    });

    // Create test user
    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash: 'user123',  // Plain text - model will hash it
      role: 'user',
      isActive: true
    });
    console.log('Created users');

    // Create clothing categories
    const categories = await Category.insertMany([
      { name: "Men's Clothing", slug: 'mens-clothing' },
      { name: "Women's Clothing", slug: 'womens-clothing' },
      { name: "Kids' Clothing", slug: 'kids-clothing' },
      { name: 'Accessories', slug: 'accessories' },
      { name: 'Footwear', slug: 'footwear' },
      { name: 'Sportswear', slug: 'sportswear' }
    ]);
    console.log('Created categories');

    const mensCategory = categories[0]._id;
    const womensCategory = categories[1]._id;
    const kidsCategory = categories[2]._id;
    const accessoriesCategory = categories[3]._id;
    const footwearCategory = categories[4]._id;
    const sportswearCategory = categories[5]._id;

    // Create clothing products (prices in PKR)
    const products = [
      // Men's Clothing
      { name: 'Classic Fit Cotton Shirt', description: 'Premium cotton shirt with a classic fit. Perfect for office or casual wear. Features button-down collar and chest pocket.', price: 2499, stock: 50, categoryId: mensCategory, images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400'], status: 'active' },
      { name: 'Slim Fit Denim Jeans', description: 'Modern slim fit jeans made from premium stretch denim. Comfortable all-day wear with classic 5-pocket styling.', price: 3999, stock: 35, categoryId: mensCategory, images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'], status: 'active' },
      { name: 'Wool Blend Blazer', description: 'Sophisticated wool blend blazer perfect for business meetings or evening events. Two-button closure with notch lapels.', price: 8999, stock: 20, categoryId: mensCategory, images: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'], status: 'active' },
      { name: 'Casual Polo Shirt', description: 'Breathable cotton polo shirt with ribbed collar. Available in multiple colors. Great for golf or casual outings.', price: 1799, stock: 60, categoryId: mensCategory, images: ['https://images.unsplash.com/photo-1625910513413-5fc45e80b5b7?w=400'], status: 'active' },
      { name: 'Chino Pants', description: 'Versatile chino pants with a tailored fit. Made from soft cotton twill with slight stretch for comfort.', price: 2999, stock: 45, categoryId: mensCategory, images: ['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400'], status: 'active' },
      
      // Women's Clothing
      { name: 'Floral Summer Dress', description: 'Beautiful floral print midi dress perfect for summer. Features V-neck, flutter sleeves, and flowy skirt.', price: 3499, stock: 40, categoryId: womensCategory, images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400'], status: 'active' },
      { name: 'High-Waist Skinny Jeans', description: 'Flattering high-waist skinny jeans with super stretch. Sculpts and lifts for a perfect silhouette.', price: 3799, stock: 55, categoryId: womensCategory, images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400'], status: 'active' },
      { name: 'Silk Blouse', description: 'Elegant silk blouse with delicate button details. Perfect for work or evening wear. Dry clean only.', price: 4499, stock: 30, categoryId: womensCategory, images: ['https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400'], status: 'active' },
      { name: 'Cashmere Cardigan', description: 'Luxuriously soft cashmere cardigan. Perfect layering piece for any season. Features mother-of-pearl buttons.', price: 7499, stock: 25, categoryId: womensCategory, images: ['https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400'], status: 'active' },
      { name: 'Pleated Midi Skirt', description: 'Elegant pleated midi skirt with elastic waistband. Flows beautifully when walking. Fully lined.', price: 2799, stock: 35, categoryId: womensCategory, images: ['https://images.unsplash.com/photo-1583496661160-fb5886a0uj9a?w=400'], status: 'active' },
      
      // Kids' Clothing
      { name: 'Kids Graphic T-Shirt', description: 'Fun graphic tee for kids made from 100% organic cotton. Pre-shrunk and machine washable.', price: 999, stock: 80, categoryId: kidsCategory, images: ['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400'], status: 'active' },
      { name: 'Kids Denim Overalls', description: 'Adorable denim overalls with adjustable straps. Features multiple pockets and snap closures for easy changes.', price: 1999, stock: 45, categoryId: kidsCategory, images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400'], status: 'active' },
      { name: 'Kids Hoodie', description: 'Cozy fleece-lined hoodie perfect for playtime. Features kangaroo pocket and durable construction.', price: 1499, stock: 60, categoryId: kidsCategory, images: ['https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=400'], status: 'active' },
      { name: 'Kids Party Dress', description: 'Beautiful party dress with tulle skirt. Perfect for special occasions. Includes matching headband.', price: 2499, stock: 30, categoryId: kidsCategory, images: ['https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=400'], status: 'active' },
      
      // Accessories
      { name: 'Leather Belt', description: 'Genuine leather belt with brushed metal buckle. Classic design that complements any outfit.', price: 2249, stock: 70, categoryId: accessoriesCategory, images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400'], status: 'active' },
      { name: 'Wool Scarf', description: 'Soft merino wool scarf in classic plaid pattern. Generous size for multiple styling options.', price: 1999, stock: 50, categoryId: accessoriesCategory, images: ['https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=400'], status: 'active' },
      { name: 'Leather Wallet', description: 'Slim bifold wallet crafted from full-grain leather. Features RFID blocking technology and multiple card slots.', price: 2999, stock: 40, categoryId: accessoriesCategory, images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=400'], status: 'active' },
      { name: 'Sunglasses', description: 'Classic aviator sunglasses with UV400 protection. Lightweight metal frame with polarized lenses.', price: 3999, stock: 35, categoryId: accessoriesCategory, images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400'], status: 'active' },
      { name: 'Canvas Tote Bag', description: 'Durable canvas tote bag with leather handles. Spacious interior with zippered pocket. Perfect for everyday use.', price: 1749, stock: 55, categoryId: accessoriesCategory, images: ['https://images.unsplash.com/photo-1544816155-12df9643f363?w=400'], status: 'active' },
      
      // Footwear
      { name: 'Classic Leather Sneakers', description: 'Minimalist leather sneakers with cushioned insole. Versatile design pairs with everything from jeans to chinos.', price: 4999, stock: 40, categoryId: footwearCategory, images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400'], status: 'active' },
      { name: 'Running Shoes', description: 'Lightweight running shoes with responsive cushioning. Breathable mesh upper and durable rubber outsole.', price: 6499, stock: 50, categoryId: footwearCategory, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'], status: 'active' },
      { name: 'Chelsea Boots', description: 'Classic Chelsea boots in premium leather. Elastic side panels for easy on/off. Goodyear welted construction.', price: 8999, stock: 25, categoryId: footwearCategory, images: ['https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=400'], status: 'active' },
      { name: 'Sandals', description: 'Comfortable leather sandals with contoured footbed. Adjustable straps for perfect fit. Great for summer.', price: 2499, stock: 45, categoryId: footwearCategory, images: ['https://images.unsplash.com/photo-1603487742131-4160ec999306?w=400'], status: 'active' },
      { name: 'High Heels', description: 'Elegant stiletto heels in classic black. 3-inch heel with cushioned insole for comfort. Perfect for formal events.', price: 4499, stock: 30, categoryId: footwearCategory, images: ['https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400'], status: 'active' },
      
      // Sportswear
      { name: 'Performance T-Shirt', description: 'Moisture-wicking performance tee for intense workouts. Quick-dry fabric with anti-odor technology.', price: 1499, stock: 70, categoryId: sportswearCategory, images: ['https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400'], status: 'active' },
      { name: 'Yoga Pants', description: 'High-waist yoga pants with 4-way stretch. Squat-proof fabric with hidden pocket for keys or cards.', price: 3249, stock: 55, categoryId: sportswearCategory, images: ['https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400'], status: 'active' },
      { name: 'Track Jacket', description: 'Lightweight track jacket with full zip. Mesh lining for breathability. Reflective details for visibility.', price: 3749, stock: 40, categoryId: sportswearCategory, images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400'], status: 'active' },
      { name: 'Sports Shorts', description: 'Athletic shorts with built-in liner. Lightweight and breathable with secure zip pocket.', price: 1999, stock: 60, categoryId: sportswearCategory, images: ['https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=400'], status: 'active' },
      { name: 'Compression Leggings', description: 'Compression leggings for enhanced performance. Supports muscles and improves circulation during workouts.', price: 2749, stock: 45, categoryId: sportswearCategory, images: ['https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=400'], status: 'active' }
    ];

    await Product.insertMany(products);
    console.log('Created products');

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📧 Login credentials:');
    console.log('   Admin: admin@store.com / admin123');
    console.log('   User:  john@example.com / user123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
