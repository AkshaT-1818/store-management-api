const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

/* ================= MIDDLEWARE ================= */

app.use(express.json());

/* ================= DATABASE CONNECTION ================= */

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/storeDB")
.then(()=> console.log("MongoDB Connected"))
.catch(err => console.log("DB Error:", err));


/* ================= PRODUCT SCHEMA ================= */

const productSchema = new mongoose.Schema({

  productName:{
    type:String,
    required:true
  },

  productCode:{
    type:String,
    required:true,
    unique:true
  },

  category:{
    type:String,
    enum:["Electronics","Clothing","Food","Furniture"]
  },

  supplierName:{
    type:String,
    required:true
  },

  quantityInStock:{
    type:Number,
    min:0
  },

  reorderLevel:{
    type:Number,
    min:1
  },

  unitPrice:{
    type:Number,
    min:1
  },

  manufactureDate:{
    type:Date
  },

  productType:{
    type:String,
    enum:["Perishable","Non-Perishable"]
  },

  status:{
    type:String,
    enum:["Available","Out of Stock"],
    default:"Available"
  }

},{timestamps:true});

const Product = mongoose.model("Product",productSchema);


/* ================= ROUTES ================= */


/* ADD PRODUCT */
app.post("/products", async (req,res)=>{
  try{

    const product = new Product(req.body);
    await product.save();

    res.status(201).json(product);

  }catch(error){
    res.status(400).json({error:error.message});
  }
});


/* GET ALL PRODUCTS */
app.get("/products", async (req,res)=>{
  try{

    const products = await Product.find();

    res.status(200).json(products);

  }catch(error){
    res.status(500).json({error:error.message});
  }
});


/* GET PRODUCT BY ID */
app.get("/products/:id", async (req,res)=>{
  try{

    const product = await Product.findById(req.params.id);

    if(!product){
      return res.status(404).json({message:"Product not found"});
    }

    res.status(200).json(product);

  }catch(error){
    res.status(500).json({error:error.message});
  }
});


/* UPDATE PRODUCT */
app.put("/products/:id", async (req,res)=>{
  try{

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true, runValidators:true}
    );

    if(!product){
      return res.status(404).json({message:"Product not found"});
    }

    res.status(200).json(product);

  }catch(error){
    res.status(400).json({error:error.message});
  }
});


/* DELETE PRODUCT */
app.delete("/products/:id", async (req,res)=>{
  try{

    const product = await Product.findByIdAndDelete(req.params.id);

    if(!product){
      return res.status(404).json({message:"Product not found"});
    }

    res.status(200).json({message:"Product deleted successfully"});

  }catch(error){
    res.status(500).json({error:error.message});
  }
});


/* SEARCH PRODUCT BY NAME */
app.get("/products/search", async (req,res)=>{
  try{

    const {name} = req.query;

    const products = await Product.find({
      productName:{$regex:name,$options:"i"}
    });

    res.status(200).json(products);

  }catch(error){
    res.status(500).json({error:error.message});
  }
});


/* FILTER BY CATEGORY */
app.get("/products/category", async (req,res)=>{
  try{

    const {cat} = req.query;

    const products = await Product.find({category:cat});

    res.status(200).json(products);

  }catch(error){
    res.status(500).json({error:error.message});
  }
});


/* ================= ERROR HANDLING ================= */

app.use((err,req,res,next)=>{
  res.status(500).json({
    message:"Server Error",
    error:err.message
  });
});


/* ================= SERVER ================= */

app.listen(PORT,()=>{
  console.log(`Server running on port ${PORT}`);
});