import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Container, TextField, Button, Typography, Paper, Box, Grid, Alert, AppBar, Toolbar, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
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
    const [listings, setListings] = useState([]);
    const navigate = useNavigate();
    
    const getListings = async () => {
        try{
            const response = await axios.get('http://localhost:5005/listings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log(response.data);
            setListings(response.data.listings || []);
        } catch (error) {
            console.error(error);
        }
    }
    useEffect(() => {
        getListings();
    }, []);
    
    return (
        <Container>
            <h1>All Listings</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                {listings.map((listing) => (
                    <div key={listing.id} 
                         onClick={() => navigate(`/listing/${listing.id}`)}
                         style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '5px', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}>
                        <img src={listing.thumbnail || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='} 
                             alt={listing.title} 
                             style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '4px' }} 
                        />
                        <h3 style={{ margin: '10px 0 5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={listing.title}>
                            {listing.title}
                        </h3>
                        <p style={{ margin: '5px 0 0', fontWeight: 'bold', color: '#1976d2' }}>
                            Total reviews: {listing.reviews.length}
                        </p>
            
                        <p style={{ margin: '5px 0 0', fontWeight: 'bold', color: '#1976d2' }}>
                            Price: ${listing.price} / night
                        </p>
                    </div>
                ))}
            </div>
        </Container>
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
    
    const DEFAULT_THUMBNAIL = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZWVlIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5Ij5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=";
         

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

const EditListing = () => {
    const { id } = useParams();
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

    useEffect(() => {
        const fetchListing = async () => {
            try {
                const response = await axios.get(`http://localhost:5005/listings/${id}`);
                const data = response.data.listing;
                setTitle(data.title);
                setAddress(typeof data.address === 'object' ? data.address.street : data.address);
                setPrice(data.price);
                setThumbnail(data.thumbnail);
                if (data.metadata) {
                    setPropertyType(data.metadata.propertyType || '');
                    setBathrooms(data.metadata.bathrooms || '');
                    setBedrooms(data.metadata.bedrooms || '');
                    setAmenities(data.metadata.amenities ? data.metadata.amenities.join(', ') : '');
                }
            } catch (err) {
                console.error(err);
            }
        };
        if (id) fetchListing();
    }, [id]);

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

    const updateListing = async () => {
        setError('');
        try {
            const payload = {
                title,
                address,
                price: Number(price),
                thumbnail,
                metadata: {
                    propertyType,
                    bathrooms: Number(bathrooms),
                    bedrooms: Number(bedrooms),
                    amenities: amenities.split(',').map(s => s.trim())
                }
            };

            await axios.put(`http://localhost:5005/listings/${id}`, payload, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            navigate('/dashboard/mylisting');
        } catch (error) {
            console.error(error);
            setError('Failed to update listing.');
        }
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>Edit Listing</Typography>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Paper sx={{ p: 3 }}>
                <TextField required label="Title" value={title} onChange={e => setTitle(e.target.value)} fullWidth margin="normal" />
                <TextField required label="Address" value={address} onChange={e => setAddress(e.target.value)} fullWidth margin="normal" />
                <TextField required label="Price (per night)" value={price} onChange={e => setPrice(e.target.value)} fullWidth margin="normal" />
                <TextField label="Property Type" value={propertyType} onChange={e => setPropertyType(e.target.value)} fullWidth margin="normal" />
                <Box sx={{ mt: 2, mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>Image</Typography>
                    <input type="file" onChange={handleFileChange} accept="image/*" />
                    {thumbnail && <Box mt={2}><img src={thumbnail} alt="Preview" style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }} /></Box>}
                </Box>
                <TextField label="Bedrooms" value={bedrooms} onChange={e => setBedrooms(e.target.value)} fullWidth margin="normal" />
                <TextField label="Bathrooms" value={bathrooms} onChange={e => setBathrooms(e.target.value)} fullWidth margin="normal" />
                <TextField label="Amenities" value={amenities} onChange={e => setAmenities(e.target.value)} fullWidth margin="normal" helperText="Comma separated" />
                <Button variant="contained" color="primary" onClick={updateListing} size="large" fullWidth sx={{ mt: 3 }}>Save Changes</Button>
            </Paper>
        </Container>
    );
};

const MyListingDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [listing, setListing] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const response = await axios.get(`http://localhost:5005/listings/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setListing(response.data.listing);
            } catch (error) {
                console.error(error);
            }
        };
        fetchDetail();
    }, [id, token]);

    if (!listing) return <div>Loading...</div>;

    return (
        <Container>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">{listing.title}</Typography>
                <Button variant="contained" onClick={() => navigate(`/dashboard/mylisting/edit/${id}`)}>Edit</Button>
            </Box>
            <img src={listing.thumbnail} alt={listing.title} style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }} />
            <p>Price: ${listing.price}</p>
            <p>Address: {typeof listing.address === 'object' ? listing.address.street : listing.address}</p>
        </Container>
    );
};

const MyListing = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [listings, setListings] = useState([]);

    // Publish Modal states
    const [openPublish, setOpenPublish] = useState(false);
    const [currentListingId, setCurrentListingId] = useState(null);
    const [availability, setAvailability] = useState([{ start: '', end: '' }]);
    const [publishError, setPublishError] = useState('');
    const [publishSuccess, setPublishSuccess] = useState('');

    const fetchMyListings = async () => {
        try{
            const response = await axios.get('http://localhost:5005/listings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log(response.data);
            setListings(response.data.listings || []); 
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchMyListings();
    }, [token]);

    const deleteListing = async (id, e) => {
        e.stopPropagation(); 
        if (window.confirm('Are you sure you want to delete this listing?')) {
            try {
                await axios.delete(`http://localhost:5005/listings/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setListings(listings.filter(listing => listing.id !== id));
            } catch (error) {
                console.error(error);
                alert('Failed to delete listing');
            }
        }
    };

    const openPublishModal = (id, e) => {
        e.stopPropagation();
        setCurrentListingId(id);
        setAvailability([{ start: '', end: '' }]);
        setPublishError('');
        setPublishSuccess('');
        setOpenPublish(true);
    };

    const handlePublish = async () => {
        setPublishError('');
        setPublishSuccess('');
        try {
            await axios.put(`http://localhost:5005/listings/publish/${currentListingId}`, {
                availability: availability
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setPublishSuccess('Listing is now live!');
            setTimeout(() => {
                 setOpenPublish(false);
                 setPublishSuccess('');
            }, 1500);
            fetchMyListings(); 
        } catch (error) {
            console.error(error);
            setPublishError('Failed to publish listing. Please check dates.');
        }
    };

    const addDateRange = () => {
        setAvailability([...availability, { start: '', end: '' }]);
    };

    const handleDateChange = (index, field, value) => {
        const newAvailability = [...availability];
        newAvailability[index][field] = value;
        setAvailability(newAvailability);
    };

    return (
        <Container>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', marginBottom: '20px' }}>
                <Typography variant="h4">My Listings</Typography>
                <Button variant="contained" color="primary" onClick={() => navigate('/dashboard/mylisting/new')}>
                    Create New Listing
                </Button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                {listings.map((listing) => (
                    <div key={listing.id} 
                         onClick={() => navigate(`/dashboard/mylisting/${listing.id}`)}
                         style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '5px', display: 'flex', flexDirection: 'column', cursor: 'pointer', position: 'relative' }}>
                        
                        <button 
                            onClick={(e) => deleteListing(listing.id, e)}
                            style={{
                                position: 'absolute',
                                top: '5px',
                                right: '5px',
                                background: 'black',
                                color: 'white',
                                border: 'none',
                                borderRadius: '50%',
                                width: '24px',
                                height: '24px',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 2
                            }}
                            title="Delete Listing"
                        >
                            X
                        </button>

                        <img src={listing.thumbnail || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='} 
                             alt={listing.title} 
                             style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '4px' }} 
                        />
                        <h3 style={{ margin: '10px 0 5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={listing.title}>
                            {listing.title}
                        </h3>
                        <p style={{ margin: '5px 0 0', fontWeight: 'bold', color: '#1976d2' }}>
                            Total reviews: {listing.reviews.length}
                        </p>
            
                        <p style={{ margin: '5px 0 0', fontWeight: 'bold', color: '#1976d2' }}>
                            Price: ${listing.price} / night
                        </p>

                        {/* Go Live Button */}
                        {!listing.published && (
                            <Button 
                                variant="contained" 
                                color="success" 
                                size="small" 
                                onClick={(e) => openPublishModal(listing.id, e)}
                                sx={{ mt: 1 }}
                            >
                                Go Live
                            </Button>
                        )}
                        {listing.published && (
                             <Button variant="outlined" color="warning" size="small" sx={{ mt: 1 }} disabled>
                                Live
                            </Button>
                        )}
                    </div>
                ))}
            </div>

            <Dialog open={openPublish} onClose={() => setOpenPublish(false)} fullWidth maxWidth="sm">
                <DialogTitle>Publish Listing</DialogTitle>
                <DialogContent>
                    {publishError && <Alert severity="error" sx={{ mb: 2 }}>{publishError}</Alert>}
                    {publishSuccess && <Alert severity="success" sx={{ mb: 2 }}>{publishSuccess}</Alert>}
                    <Typography gutterBottom>Set availability dates:</Typography>
                    {availability.map((range, index) => (
                        <Box key={index} display="flex" gap={2} mb={2} alignItems="center">
                            <TextField
                                type="date"
                                label="Start Date"
                                InputLabelProps={{ shrink: true }}
                                value={range.start}
                                onChange={(e) => handleDateChange(index, 'start', e.target.value)}
                                fullWidth
                            />
                            <TextField
                                type="date"
                                label="End Date"
                                InputLabelProps={{ shrink: true }}
                                value={range.end}
                                onChange={(e) => handleDateChange(index, 'end', e.target.value)}
                                fullWidth
                            />
                        </Box>
                    ))}
                    <Button onClick={addDateRange}>+ Add another date range</Button>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPublish(false)}>Cancel</Button>
                    <Button onClick={handlePublish} variant="contained" color="primary">Publish</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

const ListingDetail = () => {
    const { id } = useParams();
    const [listing, setListing] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const response = await axios.get(`http://localhost:5005/listings/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setListing(response.data.listing);
            } catch (error) {
                console.error(error);
            }
        };
        if (id) fetchDetail();
    }, [id, token]);

    if (!listing) return <div>Loading...</div>;

    return (
        <Container>
            <h1>{listing.title}</h1>
            <img src={listing.thumbnail} alt={listing.title} style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }} />
            <p>Address: {typeof listing.address === 'object' ? listing.address.street : listing.address}</p>
            <p>Price: ${listing.price} / night</p>
            <p>Type: {listing.metadata.propertyType}</p>
            <p>Bedrooms: {listing.metadata.bedrooms}</p>
            <p>Bathrooms: {listing.metadata.bathrooms}</p>
            <p>Amenities: {listing.metadata.amenities.join(', ')}</p>
        </Container>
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

export { Listing, MyListing, NewListing, Dashboard, ListingDetail, EditListing, MyListingDetail };
