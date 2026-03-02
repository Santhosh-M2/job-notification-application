import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobs } from '../data/jobs';
import JobCard from '../components/JobCard';
import JobModal from '../components/JobModal';
import FilterBar from '../components/FilterBar';

/**
 * Toast Component for notifications
 */
const Toast = ({ message, onClear }) => {
    useEffect(() => {
        const timer = setTimeout(onClear, 3000);
        return () => clearTimeout(timer);
    }, [onClear]);

    return (
        <div className="toast">
            {message}
        </div>
    );
};

/**
 * DETERMINISTIC MATCH SCORE ENGINE
 */
const calculateMatchScore = (job, prefs) => {
    if (!prefs) return undefined;

    let score = 0;
    const userRoleKeywords = prefs.roleKeywords ? prefs.roleKeywords.toLowerCase().split(',').map(k => k.trim()).filter(k => k) : [];
    const userPreferredLocations = prefs.preferredLocations ? prefs.preferredLocations.toLowerCase().split(',').map(k => k.trim()).filter(k => k) : [];
    const userSkills = prefs.skills ? prefs.skills.toLowerCase().split(',').map(s => s.trim()).filter(s => s) : [];

    const titleLower = job.title.toLowerCase();
    const descLower = job.description.toLowerCase();
    if (userRoleKeywords.some(k => titleLower.includes(k))) score += 25;
    if (userRoleKeywords.some(k => descLower.includes(k))) score += 15;
    if (userPreferredLocations.some(l => job.location.toLowerCase().includes(l))) score += 15;
    if (prefs.preferredMode && prefs.preferredMode.includes(job.mode)) score += 10;
    if (job.experience === prefs.experienceLevel) score += 10;
    const jobSkillsLower = job.skills.map(s => s.toLowerCase());
    if (userSkills.some(s => jobSkillsLower.includes(s))) score += 15;
    if (job.postedDaysAgo <= 2) score += 5;
    if (job.source === 'LinkedIn') score += 5;

    return Math.min(score, 100);
};

export const Home = () => {
    const navigate = useNavigate();
    return (
        <div className="container">
            <header className="context-header centered">
                <h1>Stop Missing The Right Jobs.</h1>
                <p className="subtext"> Precision-matched job discovery delivered daily at 9AM. </p>
                <div style={{ marginTop: '40px' }}>
                    <button className="btn-primary" style={{ padding: '16px 40px', fontSize: '18px' }} onClick={() => navigate('/settings')}>
                        Start Tracking
                    </button>
                </div>
            </header>
        </div>
    );
};

export const Dashboard = () => {
    const navigate = useNavigate();
    const [selectedJob, setSelectedJob] = useState(null);
    const [savedJobIds, setSavedJobIds] = useState([]);
    const [preferences, setPreferences] = useState(null);
    const [jobStatuses, setJobStatuses] = useState({});
    const [toasts, setToasts] = useState([]);
    const [filters, setFilters] = useState({
        keyword: '',
        location: '',
        mode: '',
        experience: '',
        source: '',
        sortBy: 'Latest',
        showMatchesOnly: false,
        status: 'All'
    });

    useEffect(() => {
        setSavedJobIds(JSON.parse(localStorage.getItem('savedJobs') || '[]'));
        setPreferences(JSON.parse(localStorage.getItem('jobTrackerPreferences')));
        setJobStatuses(JSON.parse(localStorage.getItem('jobTrackerStatuses') || '{}'));
    }, []);

    const addToast = (message) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message }]);
    };

    const handleStatusChange = (job, newStatus) => {
        const updatedStatuses = { ...jobStatuses, [job.id]: newStatus };
        setJobStatuses(updatedStatuses);
        localStorage.setItem('jobTrackerStatuses', JSON.stringify(updatedStatuses));

        // Track history for digest
        const history = JSON.parse(localStorage.getItem('jobTrackerStatusHistory') || '[]');
        const newEntry = {
            id: Date.now(),
            jobId: job.id,
            title: job.title,
            company: job.company,
            status: newStatus,
            date: new Date().toLocaleString()
        };
        localStorage.setItem('jobTrackerStatusHistory', JSON.stringify([newEntry, ...history].slice(0, 20)));

        addToast(`Status updated: ${newStatus}`);
    };

    const toggleSaveJob = (id) => {
        const updated = savedJobIds.includes(id) ? savedJobIds.filter(s => s !== id) : [...savedJobIds, id];
        setSavedJobIds(updated);
        localStorage.setItem('savedJobs', JSON.stringify(updated));
    };

    const jobsWithScores = useMemo(() => {
        return jobs.map(job => ({
            ...job,
            matchScore: calculateMatchScore(job, preferences),
            status: jobStatuses[job.id] || 'Not Applied'
        }));
    }, [preferences, jobStatuses]);

    const filteredJobs = useMemo(() => {
        let result = jobsWithScores.filter(job => {
            const matchKeyword = job.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
                job.company.toLowerCase().includes(filters.keyword.toLowerCase());
            const matchLocation = filters.location ? job.location === filters.location : true;
            const matchMode = filters.mode ? job.mode === filters.mode : true;
            const matchExperience = filters.experience ? job.experience === filters.experience : true;
            const matchSource = filters.source ? job.source === filters.source : true;
            const matchStatus = filters.status === 'All' ? true : job.status === filters.status;

            const matchThreshold = filters.showMatchesOnly ? (job.matchScore >= (preferences?.minMatchScore || 0)) : true;

            return matchKeyword && matchLocation && matchMode && matchExperience && matchSource && matchStatus && matchThreshold;
        });

        if (filters.sortBy === 'Latest') result.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
        if (filters.sortBy === 'Oldest') result.sort((a, b) => b.postedDaysAgo - a.postedDaysAgo);
        if (filters.sortBy === 'Match Score') result.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
        if (filters.sortBy === 'Salary') {
            result.sort((a, b) => {
                const getVal = (s) => parseInt(s.match(/(\d+)/)?.[1] || 0);
                return getVal(b.salaryRange) - getVal(a.salaryRange);
            });
        }

        return result;
    }, [filters, jobsWithScores, preferences]);

    const uniqueLocations = Array.from(new Set(jobs.map(j => j.location))).sort();
    const uniqueModes = Array.from(new Set(jobs.map(j => j.mode))).sort();
    const uniqueExperiences = ['Fresher', '0-1', '1-3', '3-5', 'Lead / Principal (8+ years)'];
    const uniqueSources = Array.from(new Set(jobs.map(j => j.source))).sort();

    return (
        <div className="container">
            <header className="context-header">
                <h1>Discovery Dashboard</h1>
                <p className="subtext">Explore high-potential engineering roles from India's top tech companies.</p>
            </header>

            {!preferences && (
                <div className="matching-banner">
                    <p>Set your preferences to activate intelligent matching.</p>
                    <button className="btn-secondary" onClick={() => navigate('/settings')}>Set Preferences</button>
                </div>
            )}

            <FilterBar
                filters={filters}
                onFilterChange={(key, val) => setFilters(prev => ({ ...prev, [key]: val }))}
                onSortChange={(val) => setFilters(prev => ({ ...prev, sortBy: val }))}
                locations={uniqueLocations}
                modes={uniqueModes}
                experiences={uniqueExperiences}
                sources={uniqueSources}
            />

            {filteredJobs.length > 0 ? (
                <div className="job-grid">
                    {filteredJobs.map(job => (
                        <JobCard
                            key={job.id}
                            job={job}
                            onView={setSelectedJob}
                            onSave={toggleSaveJob}
                            isSaved={savedJobIds.includes(job.id)}
                            matchScore={job.matchScore}
                            status={jobStatuses[job.id]}
                            onStatusChange={handleStatusChange}
                        />
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <h2>No jobs match your criteria.</h2>
                    <p>Adjust filters or lower your matching threshold.</p>
                    <button className="btn-secondary" style={{ marginTop: '24px' }} onClick={() => setFilters({
                        keyword: '', location: '', mode: '', experience: '', source: '', sortBy: 'Latest', showMatchesOnly: false, status: 'All'
                    })}>Clear Filters</button>
                </div>
            )}

            {selectedJob && <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />}

            <div className="toast-container">
                {toasts.map(toast => (
                    <Toast key={toast.id} message={toast.message} onClear={() => setToasts(t => t.filter(x => x.id !== toast.id))} />
                ))}
            </div>
        </div>
    );
};

export const Saved = () => {
    const [savedJobs, setSavedJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [preferences, setPreferences] = useState(null);
    const [jobStatuses, setJobStatuses] = useState({});
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        const savedIds = JSON.parse(localStorage.getItem('savedJobs') || '[]');
        const prefs = JSON.parse(localStorage.getItem('jobTrackerPreferences'));
        const statuses = JSON.parse(localStorage.getItem('jobTrackerStatuses') || '{}');
        setPreferences(prefs);
        setJobStatuses(statuses);

        const filtered = jobs.map(job => ({
            ...job,
            matchScore: calculateMatchScore(job, prefs),
            status: statuses[job.id] || 'Not Applied'
        })).filter(job => savedIds.includes(job.id));
        setSavedJobs(filtered);
    }, []);

    const addToast = (message) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message }]);
    };

    const handleStatusChange = (job, newStatus) => {
        const updatedStatuses = { ...jobStatuses, [job.id]: newStatus };
        setJobStatuses(updatedStatuses);
        localStorage.setItem('jobTrackerStatuses', JSON.stringify(updatedStatuses));

        const history = JSON.parse(localStorage.getItem('jobTrackerStatusHistory') || '[]');
        const newEntry = {
            id: Date.now(),
            jobId: job.id,
            title: job.title,
            company: job.company,
            status: newStatus,
            date: new Date().toLocaleString()
        };
        localStorage.setItem('jobTrackerStatusHistory', JSON.stringify([newEntry, ...history].slice(0, 20)));

        // Update list to show new status immediately
        setSavedJobs(prev => prev.map(s => s.id === job.id ? { ...s, status: newStatus } : s));
        addToast(`Status updated: ${newStatus}`);
    };

    const removeSavedJob = (id) => {
        const updated = savedJobs.filter(j => j.id !== id);
        setSavedJobs(updated);
        localStorage.setItem('savedJobs', JSON.stringify(updated.map(j => j.id)));
    };

    return (
        <div className="container">
            <header className="context-header">
                <h1>Saved Jobs</h1>
                <p className="subtext">Keep track of the roles you're interested in.</p>
            </header>

            {savedJobs.length > 0 ? (
                <div className="job-grid">
                    {savedJobs.map(job => (
                        <JobCard
                            key={job.id}
                            job={job}
                            onView={setSelectedJob}
                            onSave={removeSavedJob}
                            isSaved={true}
                            matchScore={job.matchScore}
                            status={job.status}
                            onStatusChange={handleStatusChange}
                        />
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <h2>Your saved list is empty.</h2>
                    <p>Bookmark high-potential jobs from the dashboard to track them here.</p>
                </div>
            )}

            {selectedJob && <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />}

            <div className="toast-container">
                {toasts.map(toast => (
                    <Toast key={toast.id} message={toast.message} onClear={() => setToasts(t => t.filter(x => x.id !== toast.id))} />
                ))}
            </div>
        </div>
    );
};

export const Digest = () => {
    const [digest, setDigest] = useState(null);
    const [prefs, setPrefs] = useState(null);
    const [history, setHistory] = useState([]);
    const today = new Date().toISOString().split('T')[0];
    const storageKey = `jobTrackerDigest_${today}`;

    useEffect(() => {
        setPrefs(JSON.parse(localStorage.getItem('jobTrackerPreferences')));
        setDigest(JSON.parse(localStorage.getItem(storageKey)));
        setHistory(JSON.parse(localStorage.getItem('jobTrackerStatusHistory') || '[]'));
    }, [storageKey]);

    const generateDigest = () => {
        if (!prefs) return;
        const scoredJobs = jobs.map(job => ({ ...job, matchScore: calculateMatchScore(job, prefs) }));
        const topJobs = scoredJobs.sort((a, b) => b.matchScore !== a.matchScore ? b.matchScore - a.matchScore : a.postedDaysAgo - b.postedDaysAgo).slice(0, 10);
        setDigest(topJobs);
        localStorage.setItem(storageKey, JSON.stringify(topJobs));
    };

    const getStatusClass = (status) => {
        if (status === 'Applied') return 'status-applied';
        if (status === 'Rejected') return 'status-rejected';
        if (status === 'Selected') return 'status-selected';
        return 'status-neutral';
    };

    const copyToClipboard = () => {
        if (!digest) return;
        const text = digest.map((j, i) => `${i + 1}. ${j.title} at ${j.company} (${j.location})\nScore: ${j.matchScore}% | ${j.applyUrl}`).join('\n\n');
        navigator.clipboard.writeText(`My 9AM Job Digest - ${today}\n\n${text}`);
        alert('Digest copied to clipboard!');
    };

    const createEmailDraft = () => {
        if (!digest) return;
        const subject = `My 9AM Job Digest - ${today}`;
        const body = digest.map((j, i) => `${i + 1}. ${j.title} at ${j.company}\nScore: ${j.matchScore}%\nApply: ${j.applyUrl}`).join('\n\n');
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body + '\n\nThis digest was generated based on your preferences.')}`;
    };

    if (!prefs) {
        return (
            <div className="container">
                <header className="context-header"><h1>Daily Digest</h1></header>
                <div className="empty-state">
                    <h2>No Preferences Set</h2>
                    <p>Set preferences to generate a personalized digest.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ paddingBottom: '64px' }}>
            <header className="context-header">
                <h1>Daily Digest</h1>
                <p className="subtext">Your personalized summary, delivered every morning.</p>
            </header>

            {!digest ? (
                <div className="empty-state">
                    <h2>No Digest Generated</h2>
                    <p>Ready to see your top matches for today?</p>
                    <button className="btn-primary" style={{ marginTop: '24px' }} onClick={generateDigest}>Generate Digest</button>
                    <p className="simulation-note">Demo Mode: Daily 9AM trigger simulated manually.</p>
                </div>
            ) : (
                <div className="digest-view">
                    <div className="digest-container">
                        <div className="digest-header">
                            <span className="digest-date">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            <h2 className="serif" style={{ marginTop: '8px' }}>Top 10 Jobs For You — 9AM Digest</h2>
                        </div>
                        <div className="digest-list">
                            {digest.map((job, index) => (
                                <div key={job.id} className="digest-item">
                                    <div className="digest-item-content">
                                        <span className="digest-item-title">{index + 1}. {job.title}</span>
                                        <span className="digest-item-meta">{job.company} • {job.location}</span>
                                        <span className="detail-label" style={{ marginTop: '4px' }}>Match Score: <span style={{ color: 'var(--color-accent)', fontWeight: 700 }}>{job.matchScore}%</span></span>
                                    </div>
                                    <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ fontSize: '12px' }}>Apply</a>
                                </div>
                            ))}
                        </div>
                        <div className="digest-footer"> This digest was generated based on your preferences. </div>
                    </div>

                    <div className="digest-actions">
                        <button className="btn-secondary" onClick={copyToClipboard}>Copy Digest</button>
                        <button className="btn-primary" onClick={createEmailDraft}>Create Email Draft</button>
                    </div>

                    {history.length > 0 && (
                        <div className="recent-updates-card" style={{ maxWidth: '720px', margin: '40px auto' }}>
                            <h3 className="serif" style={{ marginBottom: '16px' }}>Recent Status Updates</h3>
                            <div className="update-list">
                                {history.map(update => (
                                    <div key={update.id} className="update-item">
                                        <div className="update-info">
                                            <strong>{update.title}</strong>
                                            <span style={{ fontSize: '13px' }}>{update.company}</span>
                                            <span className="update-date">{update.date}</span>
                                        </div>
                                        <span className={`status-badge ${getStatusClass(update.status)}`}>{update.status}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export const Settings = () => {
    const navigate = useNavigate();
    const [prefs, setPrefs] = useState({ roleKeywords: '', preferredLocations: '', preferredMode: ['Remote', 'Hybrid', 'Onsite'], experienceLevel: 'Fresher', skills: '', minMatchScore: 40 });
    useEffect(() => { const saved = JSON.parse(localStorage.getItem('jobTrackerPreferences')); if (saved) setPrefs(saved); }, []);
    const handleSave = () => { localStorage.setItem('jobTrackerPreferences', JSON.stringify(prefs)); alert('Preferences saved!'); navigate('/dashboard'); };
    return (
        <div className="container">
            <header className="context-header"><h1>Preferences</h1><p className="subtext">Customize your discovery engine to match your career goals.</p></header>
            <div className="card stack-3" style={{ maxWidth: '720px', marginBottom: '64px' }}>
                <div className="form-group"><label>Role Keywords</label><input type="text" value={prefs.roleKeywords} onChange={(e) => setPrefs({ ...prefs, roleKeywords: e.target.value })} /></div>
                <div className="form-group"><label>Preferred Locations</label><input type="text" value={prefs.preferredLocations} onChange={(e) => setPrefs({ ...prefs, preferredLocations: e.target.value })} /></div>
                <div className="form-group"><label>Preferred Mode</label>
                    <div className="checkbox-group">
                        {['Remote', 'Hybrid', 'Onsite'].map(mode => (
                            <label key={mode} className="checkbox-item">
                                <input type="checkbox" checked={prefs.preferredMode.includes(mode)} onChange={() => setPrefs({ ...prefs, preferredMode: prefs.preferredMode.includes(mode) ? prefs.preferredMode.filter(m => m !== mode) : [...prefs.preferredMode, mode] })} /> {mode}
                            </label>
                        ))}
                    </div>
                </div>
                <div className="form-group"><label>Experience Level</label><select value={prefs.experienceLevel} onChange={(e) => setPrefs({ ...prefs, experienceLevel: e.target.value })}><option>Fresher</option><option>0-1</option><option>1-3</option><option>3-5</option><option>Lead / Principal (8+ years)</option></select></div>
                <div className="form-group"><label>Expertise / Skills</label><input type="text" value={prefs.skills} onChange={(e) => setPrefs({ ...prefs, skills: e.target.value })} /></div>
                <div className="form-group range-slider-container"><div className="range-slider-header"><label>Minimum Match Threshold</label><span className="range-slider-value">{prefs.minMatchScore}%</span></div><input type="range" min="0" max="100" value={prefs.minMatchScore} onChange={(e) => setPrefs({ ...prefs, minMatchScore: parseInt(e.target.value) })} /></div>
                <div style={{ marginTop: '24px' }}><button className="btn-primary" style={{ width: '100%' }} onClick={handleSave}>Save Discovery Preferences</button></div>
            </div>
        </div>
    );
};

export const Proof = () => (
    <div className="container">
        <header className="context-header"><h1>Proof of Quality</h1><p className="subtext">Artifact collection and verification for the Job Notification Tracker.</p></header>
        <div className="card stack-3">
            <h3 className="serif">Intelligent Match Scoring Engine</h3>
            <ul style={{ paddingLeft: '24px', lineHeight: '1.8' }}>
                <li><strong>Role Keywords:</strong> +25 for Title, +15 for Description</li>
                <li><strong>Location:</strong> +15 for match</li>
                <li><strong>Mode:</strong> +10 for match</li>
                <li><strong>Experience:</strong> +10 for match</li>
                <li><strong>Skills:</strong> +15 for any overlap</li>
                <li><strong>Recency:</strong> +5 if {'<='} 48h</li>
                <li><strong>Source:</strong> +5 for LinkedIn</li>
            </ul>
        </div>
    </div>
);

export const NotFound = () => <div className="container"><header className="context-header"><h1>Page Not Found</h1></header></div>;

export const TestChecklist = () => {
    const navigate = useNavigate();
    const [testStatus, setTestStatus] = useState({
        "Preferences persist after refresh": false,
        "Match score calculates correctly": false,
        "Show only matches": false,
        "Save job persists after refresh": false,
        "Apply opens in new tab": false,
        "Status update persists after refresh": false,
        "Status filter works correctly": false,
        "Digest generates top 10 by score": false,
        "Digest persists for the day": false,
        "No console errors on main pages": false
    });

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('jobTrackerTestStatus'));
        if (saved) setTestStatus(saved);
    }, []);

    const toggleTest = (item) => {
        const updated = { ...testStatus, [item]: !testStatus[item] };
        setTestStatus(updated);
        localStorage.setItem('jobTrackerTestStatus', JSON.stringify(updated));
    };

    const resetTests = () => {
        if (window.confirm('Reset all test statuses?')) {
            const reset = Object.keys(testStatus).reduce((acc, key) => ({ ...acc, [key]: false }), {});
            setTestStatus(reset);
            localStorage.setItem('jobTrackerTestStatus', JSON.stringify(reset));
        }
    };

    const passedCount = Object.values(testStatus).filter(Boolean).length;
    const isReadyToShip = passedCount === 10;

    const testTips = {
        "Preferences persist after refresh": "Update settings, refresh page, check if form is prefilled.",
        "Match score calculates correctly": "Check if score matches the weighted rules (Title match +25 etc).",
        "Show only matches": "Enable toggle on dashboard and check if jobs below threshold disappear.",
        "Save job persists after refresh": "Save a job, refresh, and check the Saved tab.",
        "Apply opens in new tab": "Click Apply and check if a new browser tab opens.",
        "Status update persists after refresh": "Change status to Applied, refresh, check if badge stays blue.",
        "Status filter works correctly": "Filter dashboard by 'Applied' and verify results.",
        "Digest generates top 10 by score": "Generate digest and verify it picks the highest match scores.",
        "Digest persists for the day": "Generate digest, refresh, and confirm it's still there.",
        "No console errors on main pages": "Open DevTools and ensure no red errors appear on any route."
    };

    return (
        <div className="container" style={{ paddingBottom: '80px' }}>
            <header className="context-header">
                <h1>QA Test Checklist</h1>
                <p className="subtext">Verify all core features before proceeding to production shipping.</p>
            </header>

            <div className="checklist-card">
                <div className="test-summary-header">
                    <span className="test-pass-count">Tests Passed: {passedCount} / 10</span>
                    <button className="btn-secondary" onClick={resetTests} style={{ fontSize: '13px' }}>Reset Test Status</button>
                </div>

                {!isReadyToShip && (
                    <div className="warning-banner">
                        Resolve all issues before shipping.
                    </div>
                )}

                <div className="test-items-list">
                    {Object.keys(testStatus).map(item => (
                        <div key={item} className="test-item-row">
                            <div className="test-item-left">
                                <input
                                    type="checkbox"
                                    checked={testStatus[item]}
                                    onChange={() => toggleTest(item)}
                                />
                                <span className="test-label">{item}</span>
                            </div>
                            <span className="how-to-test" title={testTips[item]}>How to test</span>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: '32px' }}>
                    <button
                        className={isReadyToShip ? 'btn-primary' : 'btn-secondary'}
                        style={{ width: '100%', opacity: isReadyToShip ? 1 : 0.5 }}
                        onClick={() => navigate('/jt/08-ship')}
                    >
                        {isReadyToShip ? 'Proceed to Shipping' : 'Shipping Locked'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const ShipPage = () => {
    const navigate = useNavigate();
    const [isAllPassed, setIsAllPassed] = useState(false);

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('jobTrackerTestStatus') || '{}');
        const passedCount = Object.values(saved).filter(Boolean).length;
        setIsAllPassed(passedCount === 10);
    }, []);

    if (!isAllPassed) {
        return (
            <div className="container ship-lock-page">
                <div className="lock-icon">🔒</div>
                <h1 className="locked-message">Shipping Locked</h1>
                <p className="subtext" style={{ margin: '0 auto' }}>
                    Complete all 10 checklist items in the Test Checklist to unlock production shipping.
                </p>
                <button
                    className="btn-primary"
                    style={{ marginTop: '40px' }}
                    onClick={() => navigate('/jt/07-test')}
                >
                    Back to Test Checklist
                </button>
            </div>
        );
    }

    return (
        <div className="container ship-lock-page">
            <div className="lock-icon">🚢</div>
            <h1 className="success-message">Ready For Production</h1>
            <p className="subtext" style={{ margin: '0 auto' }}>
                All 10 verification tests have passed. The Job Notification Tracker is ready for the high-level shipping sequence.
            </p>
            <div className="card stack-3" style={{ marginTop: '40px', textAlign: 'left' }}>
                <h3 className="serif">Ship Manifest</h3>
                <ul style={{ paddingLeft: '20px', lineHeight: '2' }}>
                    <li>✓ Full React Implementation</li>
                    <li>✓ Intelligent Match Scoring live</li>
                    <li>✓ Daily Digest Simulation complete</li>
                    <li>✓ Persistence Logic verified</li>
                </ul>
                <button className="btn-primary" style={{ width: '100%', marginTop: '24px' }}>Execute Production Deployment</button>
            </div>
        </div>
    );
};
