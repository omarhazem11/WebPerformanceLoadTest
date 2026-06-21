# DemoQA Bookstore API Performance Testing

## Overview
This project contains performance testing results for the DemoQA Bookstore API using **Apache JMeter**.

The objective was to evaluate API performance, stability, SLA compliance, and bottlenecks under concurrent user load.

### Test Configuration
- **Tool:** Apache JMeter
- ** Virtual Users:** 20
- **Loops:** 5
- **Total Samples:** 1,100
- **Test Duration:** 5m 06s
- **Execution Date:** 21 Jun 2026

---

## Performance Summary

| Metric | Value |
|----------|----------|
| Total Samples | 1,100 |
| Total Errors | 117 (10.6%) |
| Average Response Time | 4,043 ms |
| Median Response Time | 3,831 ms |
| 90th Percentile | 6,751 ms |
| Throughput | 3.71 req/sec |
| Minimum Response Time | 126 ms |
| Maximum Response Time | 14,108 ms |

---

## SLA Results

| Endpoint | Avg Response (ms) | 90th Percentile (ms) | Status |
|-----------|------------------|----------------------|---------|
| Login | 2,757 | 3,974 | PASS |
| Generate Token | 7,017 | 10,709 | FAIL |
| Get All Books | 2,295 | 3,952 | FAIL (Avg) |
| Add Book 1 | 4,769 | 7,624 | FAIL |
| Add Book 2 | 4,378 | 6,559 | FAIL |
| Get Collection | 1,797 | 2,722 | PASS |
| Delete Book | 4,510 | 6,290 | FAIL |
| Verify Deleted | 2,004 | 3,439 | FAIL (Avg) |

---

## Key Findings

### 1. Generate Token is the Main Bottleneck
- Highest error rate: **32%**
- Average response time: **7,017 ms**
- Maximum response time: **14,108 ms**
- Significant performance variability under concurrent load

### 2. Write Operations Need Optimization
Both Add Book endpoints exceeded SLA thresholds:
- Add Book 1: 4,769 ms average
- Add Book 2: 4,378 ms average

Possible causes:
- Database contention
- Connection pool limitations
- Backend processing delays

### 3. Delete Operations are Slow
- Average response time: **4,510 ms**
- Error rate: **14.5%**
- Indicates write-path performance issues

### 4. Read Operations are Stable
The following endpoints demonstrated acceptable performance:
- Get All Books
- Get Collection
- Verify Deleted
- Login

These endpoints showed relatively low error rates and predictable response times.

---

## Recommendations

### High Priority
1. Optimize the Generate Token endpoint.
2. Investigate database locking and write-path bottlenecks.
3. Improve connection pool configuration.
4. Re-run performance tests after backend fixes.

### Medium Priority
1. Add throughput assertions.
2. Monitor Login performance at higher load levels.
3. Gradually tighten SLA thresholds after optimization.

---

## Conclusion

The API demonstrates acceptable performance for read-heavy operations but suffers from significant bottlenecks in:
- Authentication (Generate Token)
- Book creation operations
- Book deletion operations

Before increasing load levels or moving toward production readiness, backend optimization should focus on reducing response times and SLA breaches for these critical endpoints.

---

## Report

Detailed findings are available in:

`DemoQA_Performance_Report.pdf`
