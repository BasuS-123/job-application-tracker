package com.jobtracker.service;

import com.jobtracker.dto.StatsResponse;
import com.jobtracker.exception.ResourceNotFoundException;
import com.jobtracker.model.ApplicationStatus;
import com.jobtracker.model.JobApplication;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Business logic layer. Data is kept in a simple ArrayList (in memory only),
 * so everything is lost when the application restarts.
 */
@Service
public class JobApplicationService {

    private final List<JobApplication> applications = new ArrayList<>();
    private long nextId = 1;

    public synchronized List<JobApplication> getAll(String company, ApplicationStatus status) {
        List<JobApplication> result = new ArrayList<>();
        for (JobApplication app : applications) {
            boolean matchesCompany = company == null || company.isBlank()
                    || app.getCompanyName().toLowerCase().contains(company.trim().toLowerCase());
            boolean matchesStatus = status == null || app.getStatus() == status;
            if (matchesCompany && matchesStatus) {
                result.add(app);
            }
        }
        // newest first
        result.sort((a, b) -> b.getId().compareTo(a.getId()));
        return result;
    }

    public synchronized JobApplication getById(Long id) {
        for (JobApplication app : applications) {
            if (app.getId().equals(id)) {
                return app;
            }
        }
        throw new ResourceNotFoundException("Application not found with id " + id);
    }

    public synchronized JobApplication create(JobApplication application) {
        application.setId(nextId++);
        applications.add(application);
        return application;
    }

    public synchronized JobApplication update(Long id, JobApplication updated) {
        JobApplication existing = getById(id);
        existing.setCompanyName(updated.getCompanyName());
        existing.setJobTitle(updated.getJobTitle());
        existing.setLocation(updated.getLocation());
        existing.setStatus(updated.getStatus());
        existing.setAppliedDate(updated.getAppliedDate());
        existing.setJobLink(updated.getJobLink());
        existing.setNotes(updated.getNotes());
        return existing;
    }

    public synchronized void delete(Long id) {
        JobApplication existing = getById(id);
        applications.remove(existing);
    }

    public synchronized StatsResponse getStats() {
        long applied = 0, interview = 0, selected = 0, rejected = 0;
        for (JobApplication app : applications) {
            switch (app.getStatus()) {
                case APPLIED -> applied++;
                case INTERVIEW -> interview++;
                case SELECTED -> selected++;
                case REJECTED -> rejected++;
            }
        }
        return new StatsResponse(applications.size(), applied, interview, selected, rejected);
    }
}
