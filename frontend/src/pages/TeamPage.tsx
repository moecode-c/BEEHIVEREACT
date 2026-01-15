import { useMemo } from 'react';
import './HomePage.scss'; // Reuse styles
import '../App.css';

export default function TeamPage() {
    const teamMembers = useMemo(
        () => [
            {
                name: 'Ahmed Mostafa',
                title: 'Executive / Lead Defense',
                imageUrl: '/assets/images/team/ahmedpic.jpeg'
            },
            {
                name: 'Michael',
                title: 'Executive / Threat Intel',
                imageUrl: '/assets/images/team/michealpic.jpeg'
            },
            {
                name: 'Mohamed Essam',
                title: 'Executive / Ops',
                imageUrl: '/assets/images/team/mohamedpic.jpeg'
            },
            {
                name: 'Habiba',
                title: 'Executive / Recon',
                imageUrl: '/assets/images/team/habibapic.jpeg'
            }
        ],
        []
    );

    return (
        <div className="container" style={{ paddingTop: '100px' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h1 className="glitch-text" data-text="Core Team" style={{ fontSize: '3rem', color: '#fff' }}>
                    Core Team
                </h1>
                <p style={{ color: 'var(--neon-blue)', fontFamily: 'var(--font-body)' }}>
          // OPERATIVES DEPLOYED IN THE FIELD
                </p>
            </div>

            <div className="team-grid" style={{ maxWidth: '1200px', margin: '0 auto' }}>
                {teamMembers.map((member) => (
                    <div key={member.name} className="glass-panel team-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
                        <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                            <img
                                className="team-avatar"
                                src={member.imageUrl}
                                alt={member.name}
                                loading="lazy"
                                style={{ width: '150px', height: '150px', border: '2px solid var(--neon-green)', borderRadius: '50%' }}
                            />
                            <div style={{
                                position: 'absolute', bottom: '0', right: '0',
                                width: '20px', height: '20px',
                                background: 'var(--neon-green)', borderRadius: '50%',
                                border: '3px solid black'
                            }} title="Online"></div>
                        </div>

                        <div className="team-name" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{member.name}</div>
                        <div className="team-title" style={{ color: 'var(--neon-blue)', fontFamily: 'var(--font-body)' }}>{member.title}</div>

                        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '10px' }}>
                            <button className="cyber-btn" style={{ padding: '0.3em 0.8em', fontSize: '0.8rem' }}>CONTACT</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
