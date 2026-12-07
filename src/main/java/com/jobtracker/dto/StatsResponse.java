package com.jobtracker.dto;

public record StatsResponse(long total, long applied, long interview, long selected, long rejected) {
}
