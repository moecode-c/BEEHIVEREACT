import { useNavigate } from 'react-router-dom';
import './HomePage.scss'; // Reuse Hero styles like .glitch-text
import '../App.css'; // Utilities

export default function ServicesPage() {
    const navigate = useNavigate();

    const tiers = [
        {
            id: 'larva',
            level: 'LEVEL 1',
            name: 'Larva Class',
            role: 'The Scout',
            price: '$29',
            period: '/mo',
            features: [
                '1 Cloud Honeypot Node',
                'Weekly Threat PDF',
                'Critical Email Alerts',
                '"Protected by BeeHive" Badge'
            ],
            color: 'var(--neon-green)'
        },
        {
            id: 'worker',
            level: 'LEVEL 2',
            name: 'Worker Class',
            role: 'The Soldier',
            price: '$149',
            period: '/mo',
            features: [
                '5 Custom Honeypot Nodes',
                'Real-time War Room Access',
                'Firewall Blocklist Feed',
                'Monthly OSINT Deep Scan'
            ],
            color: 'var(--neon-blue)',
            popular: true
        },
        {
            id: 'queen',
            level: 'LEVEL 3',
            name: 'Queen Class',
            role: 'The Sovereign',
            price: '$499',
            period: '/mo',
            features: [
                'Internal Network Traps',
                'High-Interaction Decoys',
                'Dedicated Human Analyst',
                'Incident Response Retainer'
            ],
            color: 'var(--neon-red)'
        }
    ];

    return (
        <div className="container" style={{ paddingTop: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h1 className="glitch-text" data-text="Clearance Levels" style={{ fontSize: '3rem', marginBottom: '1rem', color: '#fff' }}>
                    Clearance Levels
                </h1>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-body)', maxWidth: '600px', margin: '0 auto' }}>
                    Select your required defense tier. Higher clearance grants access to advanced
                    counter-intelligence and active deception protocols.
                </p>
            </div>

            <div className="services-grid" style={{ maxWidth: '1200px', width: '100%', placeItems: 'center' }}>
                {tiers.map((tier) => (
                    <div
                        key={tier.id}
                        className="glass-panel"
                        style={{
                            width: '100%',
                            maxWidth: '350px',
                            minHeight: '500px',
                            display: 'flex',
                            flexDirection: 'column',
                            borderColor: tier.popular ? tier.color : undefined,
                            boxShadow: tier.popular ? `0 0 30px ${tier.color}40` : undefined,
                            position: 'relative'
                        }}
                    >
                        {tier.popular && (
                            <div style={{
                                position: 'absolute', top: 0, right: 0,
                                backgroundColor: tier.color, color: '#000',
                                padding: '4px 12px', fontWeight: 'bold', fontSize: '0.8rem',
                                borderBottomLeftRadius: '8px'
                            }}>
                                RECOMMENDED
                            </div>
                        )}

                        <div style={{
                            borderBottom: `1px solid ${tier.color}`,
                            paddingBottom: '1rem',
                            marginBottom: '1rem'
                        }}>
                            <div style={{ color: tier.color, fontSize: '0.9rem', letterSpacing: '2px', marginBottom: '0.5rem' }}>
                                CLEARANCE {tier.level}
                            </div>
                            <h2 style={{ fontSize: '2rem', margin: 0, color: '#fff' }}>{tier.name}</h2>
                            <div style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-body)' }}>
                                "{tier.role}"
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <span style={{ fontSize: '3rem', fontWeight: 'bold', color: '#fff' }}>{tier.price}</span>
                            <span style={{ color: 'rgba(255,255,255,0.5)' }}>{tier.period}</span>
                        </div>

                        <ul style={{
                            listStyle: 'none',
                            padding: 0,
                            margin: '0 0 2rem 0',
                            flexGrow: 1,
                            textAlign: 'left'
                        }}>
                            {tier.features.map((feat, i) => (
                                <li key={i} style={{
                                    marginBottom: '1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    fontFamily: 'var(--font-body)'
                                }}>
                                    <span style={{ color: tier.color, marginRight: '10px' }}>[+]</span>
                                    {feat}
                                </li>
                            ))}
                        </ul>

                        <button
                            className="cyber-btn"
                            style={{
                                width: '100%',
                                borderColor: tier.color,
                                color: tier.color
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.backgroundColor = tier.color;
                                e.currentTarget.style.color = '#000';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = tier.color;
                            }}
                        >
                            Initialize
                        </button>
                    </div>
                ))}
            </div>

        </div>
    );
}
