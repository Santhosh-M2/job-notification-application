import React from 'react';

const JobCard = ({ job, onView, onSave, isSaved, matchScore, status, onStatusChange }) => {
    const { title, company, location, mode, experience, salaryRange, source, postedDaysAgo } = job;

    const getScoreClass = (score) => {
        if (score >= 80) return 'score-high';
        if (score >= 60) return 'score-mid';
        if (score >= 40) return 'score-neutral';
        return 'score-low';
    };

    const getStatusClass = (status) => {
        if (status === 'Applied') return 'status-applied';
        if (status === 'Rejected') return 'status-rejected';
        if (status === 'Selected') return 'status-selected';
        return 'status-neutral';
    };

    return (
        <div className="card job-card">
            <div className="job-card-header">
                <div className="job-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <h3 className="job-title serif">{title}</h3>
                        {matchScore !== undefined && (
                            <span className={`score-badge ${getScoreClass(matchScore)}`}>
                                {matchScore}% Match
                            </span>
                        )}
                        <span className={`status-badge ${getStatusClass(status)}`}>
                            {status || 'Not Applied'}
                        </span>
                    </div>
                    <p className="job-company">{company}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                    <span className="badge badge-source">{source}</span>
                    <select
                        className="status-select"
                        value={status || 'Not Applied'}
                        onChange={(e) => onStatusChange(job, e.target.value)}
                    >
                        <option value="Not Applied">Not Applied</option>
                        <option value="Applied">Applied</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Selected">Selected</option>
                    </select>
                </div>
            </div>

            <div className="job-details-grid">
                <div className="detail-item">
                    <span className="detail-label">Location</span>
                    <span className="detail-value">{location} ({mode})</span>
                </div>
                <div className="detail-item">
                    <span className="detail-label">Experience</span>
                    <span className="detail-value">{experience}</span>
                </div>
                <div className="detail-item">
                    <span className="detail-label">Salary</span>
                    <span className="detail-value">{salaryRange}</span>
                </div>
                <div className="detail-item">
                    <span className="detail-label">Posted</span>
                    <span className="detail-value">{postedDaysAgo === 0 ? 'Today' : `${postedDaysAgo} days ago`}</span>
                </div>
            </div>

            <div className="job-actions">
                <button className="btn-secondary" onClick={() => onView(job)}>View</button>
                <button
                    className={`btn-secondary ${isSaved ? 'saved' : ''}`}
                    onClick={() => onSave(job.id)}
                >
                    {isSaved ? 'Saved' : 'Save'}
                </button>
                <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ textDecoration: 'none', textAlign: 'center' }}
                >
                    Apply
                </a>
            </div>
        </div>
    );
};

export default JobCard;
