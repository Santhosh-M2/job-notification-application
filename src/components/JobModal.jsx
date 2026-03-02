import React from 'react';

const JobModal = ({ job, onClose }) => {
    if (!job) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="serif">{job.title}</h2>
                    <p className="modal-subtitle">{job.company} • {job.location}</p>
                    <button className="modal-close" onClick={onClose}>&times;</button>
                </div>

                <div className="modal-body stack-3">
                    <section className="modal-section">
                        <h4 className="serif">Job Description</h4>
                        <p className="modal-description">{job.description}</p>
                    </section>

                    <section className="modal-section">
                        <h4 className="serif">Required Skills</h4>
                        <div className="skills-grid">
                            {job.skills.map((skill, index) => (
                                <span key={index} className="badge badge-skill">{skill}</span>
                            ))}
                        </div>
                    </section>

                    <section className="modal-section modal-footer-info">
                        <div className="detail-item">
                            <span className="detail-label">Salary Range</span>
                            <span className="detail-value">{job.salaryRange}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Experience</span>
                            <span className="detail-value">{job.experience}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Posted</span>
                            <span className="detail-value">{job.postedDaysAgo === 0 ? 'Today' : `${job.postedDaysAgo} days ago`}</span>
                        </div>
                    </section>
                </div>

                <div className="modal-actions">
                    <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary"
                        style={{ textDecoration: 'none', width: '100%', textAlign: 'center' }}
                    >
                        Apply Now
                    </a>
                </div>
            </div>
        </div>
    );
};

export default JobModal;
