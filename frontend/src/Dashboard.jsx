import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Container, TextField, Button, Typography, Paper, Box, Grid, Alert, AppBar, Toolbar, Dialog, DialogTitle, DialogContent, DialogActions, Select, MenuItem, InputLabel, FormControl, Rating } from '@mui/material';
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
    const [userEmail, setUserEmail] = useState(localStorage.getItem('userEmail'));
    const [allListings, setAllListings] = useState([]);
    const [displayListings, setDisplayListings] = useState([]);
    const [userBookings, setUserBookings] = useState([]);
    const navigate = useNavigate();
    

    const [searchText, setSearchText] = useState('');
    const [minBedrooms, setMinBedrooms] = useState('');
    const [maxBedrooms, setMaxBedrooms] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sortBy, setSortBy] = useState('');

    const getListings = async () => {
        try{
            const response = await axios.get('http://localhost:5005/listings');
            const data = response.data.listings || [];
            
    
            let myBookings = [];
            if (token && userEmail) {
                 try {
                     const bookingResponse = await axios.get('http://localhost:5005/bookings', {
                        headers: { 'Authorization': `Bearer ${token}` }
                     });
                     const allBookings = bookingResponse.data.bookings || [];
                     myBookings = allBookings.filter(b => b.owner === userEmail && (b.status === 'accepted' || b.status === 'pending'));
                 } catch (e) {
                     console.error("Failed to fetch bookings", e);
                 }
            }
            setUserBookings(myBookings);

            const detailedListingsPromises = data.map(l => axios.get(`http://localhost:5005/listings/${l.id}`));
            const detailedResponses = await Promise.all(detailedListingsPromises);
            
            const mergedListings = detailedResponses.map((r, index) => ({ 
                ...r.data.listing, 
                id: data[index].id,
                reviews: data[index].reviews 
            }));

      
            const publishedListings = mergedListings.filter(l => l.published);
            setAllListings(publishedListings);
       
            applyFilters(publishedListings, myBookings, { searchText: '', minBedrooms: '', maxBedrooms: '', startDate: '', endDate: '', minPrice: '', maxPrice: '', sortBy: '' });

        } catch (error) {
            console.error(error);
        }
    };

    const applyFilters = (listingsData, bookingsData, filters) => {
        let filtered = [...listingsData];
        const { searchText, minBedrooms, maxBedrooms, startDate, endDate, minPrice, maxPrice, sortBy } = filters;

        // search by title or city name
        if (searchText) {
            const lowerText = searchText.toLowerCase();
            filtered = filtered.filter(l => 
                l.title.toLowerCase().includes(lowerText) || 
                (typeof l.address === 'object' ? l.address.city.toLowerCase().includes(lowerText) : l.address.toLowerCase().includes(lowerText))
            );
        }

        // bedroom filters - standard check
        if (minBedrooms) filtered = filtered.filter(l => l.metadata && l.metadata.bedrooms >= Number(minBedrooms));
        if (maxBedrooms) filtered = filtered.filter(l => l.metadata && l.metadata.bedrooms <= Number(maxBedrooms));

        // price range
        if (minPrice) filtered = filtered.filter(l => l.price >= Number(minPrice));
        if (maxPrice) filtered = filtered.filter(l => l.price <= Number(maxPrice));

        // date range: check if the listing has availability that covers the user's requested dates
        if (startDate && endDate) {
             const start = new Date(startDate);
             const end = new Date(endDate);
             filtered = filtered.filter(l => {
                 if (!l.availability || l.availability.length === 0) return false;
                 // look for ANY available slot that fully contains the requested range
                 return l.availability.some(range => {
                     const rStart = new Date(range.start);
                     const rEnd = new Date(range.end);
                     return start >= rStart && end <= rEnd;
                 });
             });
        }

        if (sortBy) {
            filtered.sort((a, b) => {
                if (sortBy === 'price_asc') return a.price - b.price;
                if (sortBy === 'price_desc') return b.price - a.price;
                if (sortBy === 'reviews_asc') return (a.reviews?.length || 0) - (b.reviews?.length || 0);
                if (sortBy === 'reviews_desc') return (b.reviews?.length || 0) - (a.reviews?.length || 0);
                if (sortBy === 'bedrooms_asc') return (a.metadata?.bedrooms || 0) - (b.metadata?.bedrooms || 0);
                if (sortBy === 'bedrooms_desc') return (b.metadata?.bedrooms || 0) - (a.metadata?.bedrooms || 0);
                return 0;
            });
        } else {
            // default sort: show bookings I made first, then alphabetical
             filtered.sort((a, b) => {
                 const aBooked = bookingsData.some(booking => Number(booking.listingId) === Number(a.id));
                 const bBooked = bookingsData.some(booking => Number(booking.listingId) === Number(b.id));
                 if (aBooked && !bBooked) return -1;
                 if (!aBooked && bBooked) return 1;
                 return a.title.localeCompare(b.title);
             });
        }
        
        setDisplayListings(filtered);
    };

    const handleSearch = () => {
        applyFilters(allListings, userBookings, { searchText, minBedrooms, maxBedrooms, startDate, endDate, minPrice, maxPrice, sortBy });
    };

    useEffect(() => {
        getListings();
    }, [token]);

    const defaultHouseIcon = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM2NjYiPjxwYXRoIGQ9Ik0xMiAzTDIgMTJoM3Y4aDZ2LTZoMnY2aDZ2LThoM0wxMiAzem01IDE1aC0ydi02aC00djZoLTJ2LTlMMS41IDEyIDEyIDUuNSA4LjUgMTJ2OSIvPjwvc3ZnPg==";

    return (
        <Container sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
            <Paper sx={{ p: 2, mb: 3, mt: 3 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <TextField fullWidth label="Search title or city" value={searchText} onChange={e => setSearchText(e.target.value)} />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2}>
                        <TextField fullWidth label="Min Price" type="number" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2}>
                        <TextField fullWidth label="Max Price" type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2}>
                        <TextField fullWidth label="Min Beds" type="number" value={minBedrooms} onChange={e => setMinBedrooms(e.target.value)} />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2}>
                         <TextField fullWidth label="Max Beds" type="number" value={maxBedrooms} onChange={e => setMaxBedrooms(e.target.value)} />
                    </Grid>
                    
                    <Grid item xs={6} sm={4} md={3}>
                        <TextField fullWidth type="date" label="Start Date" InputLabelProps={{ shrink: true }} value={startDate} onChange={e => setStartDate(e.target.value)} />
                    </Grid>
                    <Grid item xs={6} sm={4} md={3}>
                        <TextField fullWidth type="date" label="End Date" InputLabelProps={{ shrink: true }} value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth>
                            <InputLabel>Sort By</InputLabel>
                            <Select value={sortBy} label="Sort By" onChange={e => setSortBy(e.target.value)}>
                                <MenuItem value="">None</MenuItem>
                                <MenuItem value="price_asc">Price: Low to High</MenuItem>
                                <MenuItem value="price_desc">Price: High to Low</MenuItem>
                                <MenuItem value="reviews_asc">Reviews: Low to High</MenuItem>
                                <MenuItem value="reviews_desc">Reviews: High to Low</MenuItem>
                                <MenuItem value="bedrooms_asc">Bedrooms: Min to Max</MenuItem>
                                <MenuItem value="bedrooms_desc">Bedrooms: Max to Min</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Button variant="contained" fullWidth size="large" onClick={handleSearch}>Search</Button>
                    </Grid>
                </Grid>
            </Paper>

            <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>All Listings</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fill, minmax(280px, 1fr))' }, gap: { xs: '15px', sm: '20px' } }}>
                {displayListings.map((listing) => (
                    <div key={listing.id} 
                         onClick={() => navigate(`/listing/${listing.id}`)}
                         style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '5px', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}>
                        <img src={listing.thumbnail || defaultHouseIcon} 
                             alt={listing.title} 
                             style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '4px' }} 
                        />
                        <h3 style={{ margin: '10px 0 5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={listing.title}>
                            {listing.title}
                        </h3>
                        <p style={{ margin: '5px 0 0', fontWeight: 'bold', color: '#1976d2' }}>
                            Total reviews: {listing.reviews ? listing.reviews.length : 0}
                        </p>
            
                        <p style={{ margin: '5px 0 0', fontWeight: 'bold', color: '#1976d2' }}>
                            Price: ${listing.price} / night
                        </p>
                    </div>
                ))}
            </Box>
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
    
    const DEFAULT_THUMBNAIL = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM2NjYiPjxwYXRoIGQ9Ik0xMiAzTDIgMTJoM3Y4aDZ2LTZoMnY2aDZ2LThoM0wxMiAzem01IDE1aC0ydi02aC00djZoLTJ2LTlMMS41IDEyIDEyIDUuNSA4LjUgMTJ2OSIvPjwvc3ZnPg==";
         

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
        <Container maxWidth="md" sx={{ mt: 4, mb: 4, px: { xs: 1, sm: 2, md: 3 } }}>
            <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>Create New Listing</Typography>
            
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
        <Container maxWidth="md" sx={{ mt: 4, mb: 4, px: { xs: 1, sm: 2, md: 3 } }}>
            <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>Edit Listing</Typography>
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
        <Container sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={1}>
                <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>{listing.title}</Typography>
                <Button variant="contained" onClick={() => navigate(`/dashboard/mylisting/edit/${id}`)}>Edit</Button>
            </Box>
            <img src={listing.thumbnail} alt={listing.title} style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }} />
            <p>Price: ${listing.price}</p>
            <p>Address: {typeof listing.address === 'object' ? listing.address.street : listing.address}</p>
        </Container>
    );
};

const MyListingBookings = () => {
    const { id } = useParams();
    const [bookings, setBookings] = useState([]);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [listing, setListing] = useState(null);

    const fetchData = async () => {
        try {
    
            const listingRes = await axios.get(`http://localhost:5005/listings/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setListing(listingRes.data.listing);

         
            const response = await axios.get('http://localhost:5005/bookings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
   
            const allBookings = response.data.bookings;
            const myBookings = allBookings.filter(b => String(b.listingId) === String(id));
            setBookings(myBookings);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id, token]);

    const handleAction = async (bookingId, action) => {
        try {
            await axios.put(`http://localhost:5005/bookings/${action}/${bookingId}`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchData(); 
        } catch (error) {
            console.error(error);
            alert(`Failed to ${action} booking`);
        }
    };

    const currentYear = new Date().getFullYear();

    const acceptedBookings = bookings.filter(b => b.status === 'accepted');

    // calculate total days booked this year
    const daysThisYear = acceptedBookings.reduce((acc, b) => {
        const start = new Date(b.dateRange.start);
        const end = new Date(b.dateRange.end);
        
        // simple check: if the booking touches this year at all, count it
        if (start.getFullYear() === currentYear || end.getFullYear() === currentYear) {
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            return acc + diffDays;
        }
        return acc;
    }, 0);

    // sum up profit for this year's bookings
    const profitThisYear = acceptedBookings.reduce((acc, b) => {
        const start = new Date(b.dateRange.start);
        const end = new Date(b.dateRange.end);
        
        if (start.getFullYear() === currentYear || end.getFullYear() === currentYear) {
            return acc + b.totalPrice;
        }
        return acc;
    }, 0);

    if (!listing) return <div>Loading...</div>;

    return (
        <Container sx={{ mt: 4, px: { xs: 1, sm: 2, md: 3 } }}>
            <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>Bookings for {listing.title}</Typography>
            
            <Paper sx={{ p: 3, mb: 4, bgcolor: '#e3f2fd' }}>
                <Typography variant="h6">Statistics</Typography>
                <Typography>Listing Live Since: {new Date(listing.postedOn).toLocaleDateString()}</Typography>
                <Typography>Days Booked This Year: {daysThisYear} days</Typography>
                <Typography>Profit This Year: ${profitThisYear}</Typography>
            </Paper>

            <Typography variant="h5" gutterBottom>Booking Requests</Typography>
            {bookings.length === 0 ? (
                <Typography>No bookings yet.</Typography>
            ) : (
                bookings.map(booking => (
                    <Paper key={booking.id} sx={{ p: 2, mb: 2 }}>
                        <Grid container alignItems="center" spacing={2}>
                            <Grid item xs={12} sm={8}>
                                <Typography variant="subtitle1"><strong>Booking ID:</strong> {booking.id}</Typography>
                                <Typography><strong>User:</strong> {booking.owner}</Typography>
                                <Typography><strong>Dates:</strong> {booking.dateRange.start} to {booking.dateRange.end}</Typography>
                                <Typography><strong>Total Price:</strong> ${booking.totalPrice}</Typography>
                                <Typography>
                                    <strong>Status: </strong> 
                                    <span style={{ 
                                        color: booking.status === 'accepted' ? 'green' : (booking.status === 'declined' ? 'red' : 'orange'),
                                        fontWeight: 'bold'
                                    }}>
                                        {booking.status}
                                    </span>
                                </Typography>
                            </Grid>
                            <Grid item xs={12} sm={4} display="flex" gap={1} justifyContent="flex-end">
                                {booking.status === 'pending' && (
                                    <>
                                        <Button variant="contained" color="success" onClick={() => handleAction(booking.id, 'accept')}>Accept</Button>
                                        <Button variant="contained" color="error" onClick={() => handleAction(booking.id, 'decline')}>Decline</Button>
                                    </>
                                )}
                                {booking.status !== 'pending' && (
                                    <Button disabled variant="outlined">{booking.status === 'accepted' ? 'Accepted' : 'Declined'}</Button>
                                )}
                            </Grid>
                        </Grid>
                    </Paper>
                ))
            )}
        </Container>
    );
};

const MyListing = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [userEmail] = useState(localStorage.getItem('userEmail'));
    const [listings, setListings] = useState([]);
    const [profitData, setProfitData] = useState([]);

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

    const fetchProfitData = async () => {
        try {
            const response = await axios.get('http://localhost:5005/bookings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const allBookings = response.data.bookings.filter(b => b.owner === userEmail && b.status === 'accepted');
            
            const days = Array(31).fill(0);
            
            const today = new Date();
            // reset time to midnight for accurate day comparison
            today.setHours(0,0,0,0);

            allBookings.forEach(booking => {
                const start = new Date(booking.dateRange.start);
                const end = new Date(booking.dateRange.end);
                
                const current = new Date(start.getFullYear(), start.getMonth(), start.getDate());
                const endDateLocal = new Date(end.getFullYear(), end.getMonth(), end.getDate());
                
                // calculate daily rate
                const totalDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
                const pricePerNight = booking.totalPrice / totalDays;

                // iterate through each day of the booking
                for (let d = new Date(current); d < endDateLocal; d.setDate(d.getDate() + 1)) {
                    const diffTime = today - d;
                    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
                    
                    // if this day was within the last 30 days, add the daily profit
                    if (diffDays >= 0 && diffDays <= 30) {
                        days[diffDays] += pricePerNight;
                    }
                }
            });
            setProfitData(days);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchMyListings();
        if (token && userEmail) fetchProfitData();
    }, [token, userEmail]);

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
    
    const defaultHouseIcon = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM2NjYiPjxwYXRoIGQ9Ik0xMiAzTDIgMTJoM3Y4aDZ2LTZoMnY2aDZ2LThoM0wxMiAzem01IDE1aC0ydi02aC00djZoLTJ2LTlMMS41IDEyIDEyIDUuNSA4LjUgMTJ2OSIvPjwvc3ZnPg==";

    const maxProfit = Math.max(...profitData, 1);

    return (
        <Container sx={{ px: { xs: 1, sm: 2, md: 3 } }}>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', marginBottom: '20px', flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>My Listings</Typography>
                <Button variant="contained" color="primary" onClick={() => navigate('/dashboard/mylisting/new')}>
                    Create New Listing
                </Button>
            </Box>

            <Paper sx={{ p: 3, mb: 4, overflowX: 'auto' }}>
                <Typography variant="h6" gutterBottom>Profit Last 30 Days</Typography>
                <Box height={200} display="flex" alignItems="flex-end" gap={1} minWidth={600}>
                    {profitData.map((profit, index) => (
                        <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ 
                                width: '100%', 
                                height: `${(profit / maxProfit) * 150}px`, 
                                backgroundColor: '#1976d2',
                                minHeight: profit > 0 ? '1px' : '0'
                            }} title={`$${profit.toFixed(2)}`} />
                            <Typography variant="caption" sx={{ fontSize: '0.6rem' }}>{index}</Typography>
                        </div>
                    ))}
                </Box>
                <Typography variant="caption" align="center" display="block" mt={1}>Days Ago (0 = Today)</Typography>
            </Paper>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fill, minmax(280px, 1fr))' }, gap: { xs: '15px', sm: '20px' } }}>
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

                        <img src={listing.thumbnail || defaultHouseIcon} 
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
                        <Button 
                            variant="contained" 
                            size="small" 
                            sx={{ mt: 1 }} 
                            onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/mylisting/bookings/${listing.id}`); }}
                        >
                            Bookings
                        </Button>
                    </div>
                ))}
            </Box>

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
    const [userEmail, setUserEmail] = useState(localStorage.getItem('userEmail'));
    const [bookings, setBookings] = useState([]);
    const [bookingStartDate, setBookingStartDate] = useState('');
    const [bookingEndDate, setBookingEndDate] = useState('');
    const [bookingError, setBookingError] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState('');
    

    const [openReview, setOpenReview] = useState(false);
    const [currentBookingId, setCurrentBookingId] = useState(null);
    const [reviewScore, setReviewScore] = useState(0);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewError, setReviewError] = useState('');

    const fetchDetail = async () => {
        try {
            const response = await axios.get(`http://localhost:5005/listings/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setListing(response.data.listing);

            if (token && userEmail) {
                const bookingResponse = await axios.get('http://localhost:5005/bookings', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const allBookings = bookingResponse.data.bookings || [];
                const myBookings = allBookings.filter(b => b.owner === userEmail && String(b.listingId) === String(id));
                setBookings(myBookings);
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (id) fetchDetail();
    }, [id, token, userEmail]);

    const handleBooking = async () => {
        setBookingError('');
        setBookingSuccess('');

        if (!bookingStartDate || !bookingEndDate) {
            setBookingError('Please select both start and end dates.');
            return;
        }

        const start = new Date(bookingStartDate);
        const end = new Date(bookingEndDate);

        if (start > end) {
            setBookingError('Start date cannot be after end date.');
            return;
        }
        
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays <= 0) {
             setBookingError('Booking must be for at least one night.');
             return;
        }

        const totalPrice = Number(diffDays) * Number(listing.price);

        try {
            await axios.post(`http://localhost:5005/bookings/new/${id}`, {
                dateRange: { start: bookingStartDate, end: bookingEndDate },
                totalPrice: totalPrice
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setBookingSuccess(`Booking request sent! Total price: $${totalPrice}`);
            setBookingStartDate('');
            setBookingEndDate('');
            fetchDetail();
        } catch (error) {
            console.error(error);
            setBookingError('Failed to make booking. Please try again.');
        }
    };

    const handleOpenReview = (bookingId) => {
        setCurrentBookingId(bookingId);
        setReviewScore(0);
        setReviewComment('');
        setReviewError('');
        setOpenReview(true);
    };

    const submitReview = async () => {
        setReviewError('');
        if (reviewScore === 0) {
            setReviewError('Please select a rating score.');
            return;
        }
        if (!reviewComment) {
            setReviewError('Please enter a comment.');
            return;
        }

        try {
            await axios.put(`http://localhost:5005/listings/${id}/review/${currentBookingId}`, {
                review: {
                    rating: reviewScore,
                    comment: reviewComment,
                    postedOn: new Date().toISOString()
                }
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            alert('Review submitted!');
            setOpenReview(false);
            fetchDetail(); 
        } catch (error) {
            console.error(error);
            setReviewError('Failed to submit review.');
        }
    };

    if (!listing) return <div>Loading...</div>;

    const priceDisplay = `$${listing.price} / night`; 

    return (
        <Container sx={{ mt: 4, px: { xs: 1, sm: 2, md: 3 } }}>
            <Typography variant="h3" gutterBottom sx={{ fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3rem' } }}>{listing.title}</Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                     <img src={listing.thumbnail} alt={listing.title} style={{ width: '100%', borderRadius: '8px', objectFit: 'cover' }} />
                     
                     <Box mt={4}>
                        <Typography variant="h5" gutterBottom>Reviews</Typography>
                        {listing.reviews.length === 0 ? (
                            <Typography>No reviews yet.</Typography>
                        ) : (
                            listing.reviews.map((review, index) => (
                                <Paper key={index} sx={{ p: 2, mb: 2 }}>
                                    <Box display="flex" alignItems="center" mb={1}>
                                        <Rating value={review.rating} readOnly />
                                        <Typography variant="caption" sx={{ ml: 1 }}>
                                            {new Date(review.postedOn).toLocaleDateString()}
                                        </Typography>
                                    </Box>
                                    <Typography>{review.comment}</Typography>
                                </Paper>
                            ))
                        )}
                     </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3 }}>
                         <Typography variant="h5" color="primary" gutterBottom>{priceDisplay}</Typography>
                         <Typography variant="body1" gutterBottom><strong>Address:</strong> {typeof listing.address === 'object' ? `${listing.address.street}, ${listing.address.city}, ${listing.address.state}, ${listing.address.postcode}, ${listing.address.country}` : listing.address}</Typography>
                         <Typography variant="body1" gutterBottom><strong>Type:</strong> {listing.metadata.propertyType}</Typography>
                         <Typography variant="body1" gutterBottom><strong>Bedrooms:</strong> {listing.metadata.bedrooms}</Typography>
                         <Typography variant="body1" gutterBottom><strong>Beds:</strong> {listing.metadata.beds || listing.metadata.bedrooms}</Typography> 
                         <Typography variant="body1" gutterBottom><strong>Bathrooms:</strong> {listing.metadata.bathrooms}</Typography>
                         <Typography variant="body1" gutterBottom><strong>Amenities:</strong> {listing.metadata.amenities.join(', ')}</Typography>
                         <Box mt={2}>
                             <Typography variant="h6">Rating Summary</Typography>
                             <Box display="flex" alignItems="center">
                                 <Rating value={listing.reviews.length > 0 ? listing.reviews.reduce((acc, r) => acc + r.rating, 0) / listing.reviews.length : 0} readOnly precision={0.1} />
                                 <Typography variant="body2" sx={{ ml: 1 }}>
                                     ({listing.reviews.length} reviews)
                                 </Typography>
                             </Box>
                         </Box>
                    </Paper>
                    
                    {token && (
                        <Paper sx={{ p: 3, mt: 3 }}>
                            <Typography variant="h6" gutterBottom>Make a Booking</Typography>
                            {bookingError && <Alert severity="error" sx={{ mb: 2 }}>{bookingError}</Alert>}
                            {bookingSuccess && <Alert severity="success" sx={{ mb: 2 }}>{bookingSuccess}</Alert>}
                            <TextField 
                                fullWidth 
                                type="date" 
                                label="Check-in" 
                                InputLabelProps={{ shrink: true }} 
                                value={bookingStartDate} 
                                onChange={e => setBookingStartDate(e.target.value)} 
                                margin="normal"
                            />
                            <TextField 
                                fullWidth 
                                type="date" 
                                label="Check-out" 
                                InputLabelProps={{ shrink: true }} 
                                value={bookingEndDate} 
                                onChange={e => setBookingEndDate(e.target.value)} 
                                margin="normal"
                            />
                            <Button 
                                variant="contained" 
                                color="primary" 
                                fullWidth 
                                size="large" 
                                onClick={handleBooking}
                                sx={{ mt: 2 }}
                            >
                                Book Now
                            </Button>
                        </Paper>
                    )}

                    {bookings.length > 0 && (
                        <Box mt={3}>
                            <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                                <Typography variant="h6" gutterBottom>Your Booking Status</Typography>
                                {bookings.map(booking => (
                                    <Box key={booking.id} mb={2} p={1} border="1px solid #ddd" borderRadius="4px">
                                        <Typography variant="body2">
                                            ID: {booking.id} ({booking.dateRange.start} to {booking.dateRange.end})
                                        </Typography>
                                        <Typography variant="body2" fontWeight="bold" color={booking.status === 'accepted' ? 'green' : (booking.status === 'declined' ? 'red' : 'orange')}>
                                            Status: {booking.status}
                                        </Typography>
                                        
        
                                        {booking.status === 'accepted' && (
                                            <Button 
                                                variant="outlined" 
                                                size="small" 
                                                sx={{ mt: 1 }} 
                                                onClick={() => handleOpenReview(booking.id)}
                                            >
                                                Leave a Review
                                            </Button>
                                        )}
                                    </Box>
                                ))}
                            </Paper>
                        </Box>
                    )}
                </Grid>
            </Grid>

            <Dialog open={openReview} onClose={() => setOpenReview(false)} fullWidth maxWidth="sm">
                <DialogTitle>Leave a Review</DialogTitle>
                <DialogContent>
                    {reviewError && <Alert severity="error" sx={{ mb: 2 }}>{reviewError}</Alert>}
                    <Box component="fieldset" mb={3} borderColor="transparent">
                        <Typography component="legend">Rating</Typography>
                        <Rating
                            name="simple-controlled"
                            value={reviewScore}
                            onChange={(event, newValue) => {
                                setReviewScore(newValue);
                            }}
                        />
                    </Box>
                    <TextField
                        autoFocus
                        margin="dense"
                        id="comment"
                        label="Comment"
                        type="text"
                        fullWidth
                        multiline
                        rows={4}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenReview(false)}>Cancel</Button>
                    <Button onClick={submitReview} variant="contained" color="primary">Submit Review</Button>
                </DialogActions>
            </Dialog>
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
        <Container sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
    <Typography variant="h4" component="h1" sx={{ mt: 2, fontSize: { xs: '1.5rem', sm: '2rem' } }}>Dashboard</Typography>
            <p>Welcome to your dashboard!</p>
        </Container>
    );
};  

export { Listing, MyListing, NewListing, Dashboard, ListingDetail, EditListing, MyListingDetail, MyListingBookings };
