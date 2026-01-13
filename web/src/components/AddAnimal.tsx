import React, { useState } from 'react';
import CameraCapture from './CameraCapture';

interface Props {
    onSuccess: () => void;
    userId: string;
}

export default function AddAnimal({ onSuccess, userId }: Props) {
    const [formData, setFormData] = useState({
        name: '',
        breed: '',
        details: '',
        shelter: '',
        contactInfo: '',
    });
    const [imageBase64, setImageBase64] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/animals`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': userId, // In production, use Bearer Token from Cognito
                },
                body: JSON.stringify({ ...formData, imageBase64 }),
            });

            if (res.ok) {
                onSuccess();
            } else {
                alert("Failed to create animal profile.");
            }
        } catch (err) {
            console.error(err);
            alert("Error creating animal profile.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImageBase64(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="glass-card fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Add New Animal</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Name</label>
                    <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div className="form-group">
                    <label>Suspected Breed</label>
                    <input required value={formData.breed} onChange={e => setFormData({ ...formData, breed: e.target.value })} />
                </div>
                <div className="form-group">
                    <label>Endearing Details</label>
                    <textarea required value={formData.details} onChange={e => setFormData({ ...formData, details: e.target.value })} />
                </div>
                <div className="form-group">
                    <label>Shelter Name</label>
                    <input required value={formData.shelter} onChange={e => setFormData({ ...formData, shelter: e.target.value })} />
                </div>
                <div className="form-group">
                    <label>Contact Info</label>
                    <input required value={formData.contactInfo} onChange={e => setFormData({ ...formData, contactInfo: e.target.value })} />
                </div>

                <div className="form-group">
                    <label>Photo</label>
                    {imageBase64 ? (
                        <div style={{ position: 'relative' }}>
                            <img src={imageBase64} alt="Preview" style={{ width: '100%', borderRadius: '12px', marginBottom: '1rem' }} />
                            <button type="button" className="btn btn-secondary" onClick={() => setImageBase64('')} style={{ position: 'absolute', top: '10px', right: '10px' }}>Remove</button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <CameraCapture onCapture={setImageBase64} />
                            <span>or</span>
                            <input type="file" accept="image/*" onChange={handleFileUpload} style={{ width: 'auto' }} />
                        </div>
                    )}
                </div>

                <button type="submit" className="btn" disabled={loading || !imageBase64}>
                    {loading ? "Creating..." : "✨ Launch Profile with AI Caption"}
                </button>
            </form>
        </div>
    );
}
