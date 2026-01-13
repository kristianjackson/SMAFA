import React, { useEffect, useState } from 'react';

interface Animal {
    animalId: string;
    name: string;
    breed: string;
    details: string;
    caption: string;
    imageUrl: string;
    shelter: string;
}

export default function Feed() {
    const [animals, setAnimals] = useState<Animal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL}/animals`)
            .then(res => res.json())
            .then(data => {
                setAnimals(data);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="fade-in">Loading the cuteness...</div>;

    return (
        <div className="feed-grid fade-in">
            {animals.map(animal => (
                <div key={animal.animalId} className="glass-card animal-card">
                    <img src={animal.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'} alt={animal.name} />
                    <div className="animal-info">
                        <h3>{animal.name}</h3>
                        <p className="animal-details">{animal.breed} • {animal.shelter}</p>
                        <p>{animal.details}</p>
                        <div className="ai-caption">
                            ✨ {animal.caption}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
