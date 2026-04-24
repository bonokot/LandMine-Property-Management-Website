import app from './app.js';
import dotenv from 'dotenv'

dotenv.config();

app.listen(process.env.BACKEND_PORT, () => {
    console.log(`Server running on port ${process.env.BACKEND_PORT}`);
});