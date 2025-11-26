import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Container, TextField, Button, Typography, Paper, Box, Grid, Alert, AppBar, Toolbar } from '@mui/material';
import axios from 'axios';

const fileToDataUrl = (file) => {
    const validFileTypes = [ 'image/jpeg', 'image/png', 'image/jpg' ]
    const valid = validFileTypes.find(type => type === file.type);
    if (!valid) {
        throw Error('provided file is not a png, jpg or jpeg image.');
    }
    
    const reader = new FileReader();
    const dataUrlPromise = new Promise((resolve,reject) => {
        reader.onerror = reject;
        reader.onload = () => resolve(reader.result);
    });
    reader.readAsDataURL(file);
    return dataUrlPromise;
}

const Listing = () => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    
    const getListings = async () => {
        try{
            const response = await axios.get('http://localhost:5005/listings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log(response.data);
        } catch (error) {
            console.error(error);
        }
    }
    useEffect(() => {
        getListings();
    }, []);
  
    return (
        <div>
            <h1>Listing</h1>
        </div>
    );
};

const NewListing = () => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [address, setAddress] = useState('');
    const [price, setPrice] = useState('');
    const [thumbnail, setThumbnail] = useState('');

    const [propertyType, setPropertyType] = useState('');
    const [bathrooms, setBathrooms] = useState('');
    const [bedrooms, setBedrooms] = useState('');
    const [amenities, setAmenities] = useState('');

    const [error, setError] = useState('');

    const handleFileChange = async (e) => {
        try {
            const file = e.target.files[0];
            if (file) {
                const base64 = await fileToDataUrl(file);
                setThumbnail(base64);
            }
        } catch (err) {
            setError(err.message);
        }
    };
    

    const DEFAULT_THUMBNAIL = "data:image/png;base64,https://cdn6.agoda.net/images/rooms/default-room-no-image.png?s=800x";

    const createListing = async () => {
        setError('');

        if (!title || !address || !price ) {
            setError('Please fill in all fields: title, address, price');
            return;
        }

        if (price < 0) {
            setError('Price must be greater than 0');
            return;
        }

        if (bathrooms < 0) {
            setError('Bathrooms must be greater than 0');
            return;
        }

        if (bedrooms < 0) {
            setError('Bedrooms must be greater than 0');
            return;
        }

        try{
        
            const finalThumbnail = thumbnail || DEFAULT_THUMBNAIL;

            const payload = {
                title,
                address,
                price: Number(price),
                thumbnail: finalThumbnail,
                metadata: {
                    propertyType,
                    bathrooms: Number(bathrooms),
                    bedrooms: Number(bedrooms),
                    amenities: amenities.split(',').map(s => s.trim())
                }
            };

            const response = await axios.post('http://localhost:5005/listings/new', 
                payload, 
                {
                    headers: { 'Authorization': `Bearer ${token}` }
                }
            );
            console.log(response.data);
            navigate('/dashboard/mylisting');
        } catch (error) {
            console.error(error);
            setError('Failed to create listing. Please check inputs.');
        }
    }

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>Create New Listing</Typography>
            
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Paper sx={{ p: 3 }}>
                <TextField required label="Title" value={title} onChange={e => setTitle(e.target.value)} fullWidth margin="normal" />
                
                <TextField required label="Address" value={address} onChange={e => setAddress(e.target.value)} fullWidth margin="normal" />

                <TextField required label="Price (per night)" value={price} onChange={e => setPrice(e.target.value)} fullWidth margin="normal" />

                <TextField label="Property Type" value={propertyType} onChange={e => setPropertyType(e.target.value)} fullWidth margin="normal" placeholder="e.g. Apartment, House" />

                <Box sx={{ mt: 2, mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>Image</Typography>
                    <input type="file" onChange={handleFileChange} accept="image/*" />
                    {thumbnail && (
                        <Box mt={2}>
                            <img src={thumbnail} alt="Preview" style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }} />
                        </Box>
                    )}
                </Box>

                <TextField label="Bedrooms" value={bedrooms} onChange={e => setBedrooms(e.target.value)} fullWidth margin="normal" />
                <TextField label="Bathrooms"  value={bathrooms} onChange={e => setBathrooms(e.target.value)} fullWidth margin="normal" />
                <TextField label="Amenities" value={amenities} onChange={e => setAmenities(e.target.value)} fullWidth margin="normal"
                 helperText="Separate by commas (e.g. WiFi, Pool, Gym)" />

                <Button variant="contained" color="primary" onClick={createListing} size="large" fullWidth sx={{ mt: 3 }}>
                    Create Listing
                </Button>
            </Paper>
        </Container>
    );
};

const MyListing = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [listings, setListings] = useState([]);

    useEffect(() => {
        const fetchMyListings = async () => {
            try{
                const response = await axios.get('http://localhost:5005/listings', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                console.log(response.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchMyListings();
    }, [token]);

    return (
        <div>
            <Button variant="contained" color="primary" onClick={() => navigate('/dashboard/mylisting/new')}>
                Create New Listing
            </Button>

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
        <Container>
            <h1>Dashboard</h1>
            <p>Welcome to your dashboard!</p>
        </Container>
    );
};  

export { Listing, MyListing, NewListing, Dashboard };
