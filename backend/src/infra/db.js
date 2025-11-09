import mongoose from 'mongoose'
export async function connectToDb() {

    const mongoUrl=process.env.MONGODB_URI
    await mongoose.connect(mongoUrl,{autoIndex:true})
}