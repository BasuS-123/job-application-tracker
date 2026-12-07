package com.jobtracker;

import com.jobtracker.dto.StatsResponse;
import com.jobtracker.exception.ResourceNotFoundException;
import com.jobtracker.model.ApplicationStatus;
import com.jobtracker.model.JobApplication;
import com.jobtracker.service.JobApplicationService;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class JobApplicationServiceTest {

    private JobApplication sample(String company, ApplicationStatus status) {
        JobApplication app = new JobApplication();
        app.setCompanyName(company);
        app.setJobTitle("Java Developer");
        app.setStatus(status);
        app.setAppliedDate(LocalDate.now());
        return app;
    }

    @Test
    void createAndSearchAndStats() {
        JobApplicationService service = new JobApplicationService();
        service.create(sample("Google", ApplicationStatus.APPLIED));
        service.create(sample("Amazon", ApplicationStatus.INTERVIEW));

        assertEquals(1, service.getAll("goo", null).size());
        assertEquals(1, service.getAll(null, ApplicationStatus.INTERVIEW).size());

        StatsResponse stats = service.getStats();
        assertEquals(2, stats.total());
        assertEquals(1, stats.applied());
    }

    @Test
    void deleteRemovesApplication() {
        JobApplicationService service = new JobApplicationService();
        JobApplication saved = service.create(sample("TCS", ApplicationStatus.APPLIED));
        service.delete(saved.getId());
        assertThrows(ResourceNotFoundException.class, () -> service.getById(saved.getId()));
    }
}
