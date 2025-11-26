import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const Listing = async () => {



    try{
        const response = await axios.get('http://localhost:5005/listing/all', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log(response.data);
    } catch (error) {
        console.error(error);
    }
    return (
        <div>
            
            <h1>Listing</h1>
        </div>
    );
};

const MyListing = () => {
    return (
        <div>
            <h1>My Listing</h1>
        </div>
    );
};

const Dashboard = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState(localStorage.getItem('token'));
    
    useEffect(() => {
        if (!token) {
            navigate('/login');
        }
    }, [token, navigate]);
    
    useEffect(() => {
        const interval = setInterval(() => {
            const currentToken = localStorage.getItem('token');
            setToken(currentToken);
        }, 1000);
        
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <h1>Dashboard</h1>
            <p>Welcome to your dashboard!</p>
        </>
    );
};  
export { Listing, MyListing, Dashboard };
