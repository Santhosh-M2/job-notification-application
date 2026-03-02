import React from 'react';

const FilterBar = ({
    filters,
    onFilterChange,
    onSortChange,
    locations,
    modes,
    experiences,
    sources
}) => {
    return (
        <div className="card filter-bar stack-3">
            <div className="filter-grid">
                <div className="filter-item">
                    <label>Keyword Search</label>
                    <input
                        type="text"
                        placeholder="Search title, company..."
                        value={filters.keyword}
                        onChange={(e) => onFilterChange('keyword', e.target.value)}
                    />
                </div>

                <div className="filter-item">
                    <label>Location</label>
                    <select
                        value={filters.location}
                        onChange={(e) => onFilterChange('location', e.target.value)}
                    >
                        <option value="">All Locations</option>
                        {locations.map((loc, index) => (
                            <option key={index} value={loc}>{loc}</option>
                        ))}
                    </select>
                </div>

                <div className="filter-item">
                    <label>Work Mode</label>
                    <select
                        value={filters.mode}
                        onChange={(e) => onFilterChange('mode', e.target.value)}
                    >
                        <option value="">All Modes</option>
                        {modes.map((mode, index) => (
                            <option key={index} value={mode}>{mode}</option>
                        ))}
                    </select>
                </div>

                <div className="filter-item">
                    <label>Experience</label>
                    <select
                        value={filters.experience}
                        onChange={(e) => onFilterChange('experience', e.target.value)}
                    >
                        <option value="">All Experience</option>
                        {experiences.map((exp, index) => (
                            <option key={index} value={exp}>{exp}</option>
                        ))}
                    </select>
                </div>

                <div className="filter-item">
                    <label>Source</label>
                    <select
                        value={filters.source}
                        onChange={(e) => onFilterChange('source', e.target.value)}
                    >
                        <option value="">All Sources</option>
                        {sources.map((src, index) => (
                            <option key={index} value={src}>{src}</option>
                        ))}
                    </select>
                </div>

                <div className="filter-item">
                    <label>Status</label>
                    <select
                        value={filters.status || 'All'}
                        onChange={(e) => onFilterChange('status', e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Not Applied">Not Applied</option>
                        <option value="Applied">Applied</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Selected">Selected</option>
                    </select>
                </div>

                <div className="filter-item">
                    <label>Sort By</label>
                    <select
                        value={filters.sortBy}
                        onChange={(e) => onSortChange(e.target.value)}
                    >
                        <option value="Latest">Latest</option>
                        <option value="Match Score">Match Score</option>
                        <option value="Salary">Salary (High to Low)</option>
                        <option value="Oldest">Oldest</option>
                        <option value="Title">Title (A-Z)</option>
                        <option value="Company">Company (A-Z)</option>
                    </select>
                </div>
            </div>

            <div className="match-toggle-container">
                <label className="switch">
                    <input
                        type="checkbox"
                        checked={filters.showMatchesOnly}
                        onChange={(e) => onFilterChange('showMatchesOnly', e.target.checked)}
                    />
                    <span className="slider-switch"></span>
                </label>
                <span className="toggle-label">Show only jobs above my threshold</span>
            </div>
        </div>
    );
};

export default FilterBar;
