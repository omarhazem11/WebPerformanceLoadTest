/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 89.36363636363636, "KoPercent": 10.636363636363637};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.07545454545454545, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.14, 500, 1500, "Get All Books Request"], "isController": false}, {"data": [0.02, 500, 1500, "Add First Book To Collection Request"], "isController": false}, {"data": [0.0325, 500, 1500, "Delete Book Request"], "isController": false}, {"data": [0.005, 500, 1500, "Pre-Clean Delete Book2 Request"], "isController": false}, {"data": [0.005, 500, 1500, "Pre-Clean Delete Book1 Request"], "isController": false}, {"data": [0.085, 500, 1500, "Login Request"], "isController": false}, {"data": [0.03, 500, 1500, "Add Second Book To Collection Request"], "isController": false}, {"data": [0.24, 500, 1500, "Get User Collection Request"], "isController": false}, {"data": [0.005, 500, 1500, "Generate Token Request"], "isController": false}, {"data": [0.235, 500, 1500, "Verify Book Deleted"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1100, 117, 10.636363636363637, 4043.233636363637, 126, 14108, 3831.0, 6751.299999999999, 8192.350000000002, 11346.670000000002, 3.712804449964897, 3.2627950150115437, 1.571824202084571], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Get All Books Request", 100, 8, 8.0, 2295.31, 126, 5414, 2152.5, 3951.9000000000005, 4774.799999999992, 5413.88, 0.36250534695386755, 1.685791466986638, 0.07929804464615853], "isController": false}, {"data": ["Add First Book To Collection Request", 100, 23, 23.0, 4769.049999999999, 263, 12455, 4459.5, 7623.700000000002, 9043.649999999992, 12449.099999999997, 0.36121947695419737, 0.1005946857842075, 0.17650016141995378], "isController": false}, {"data": ["Delete Book Request", 200, 29, 14.5, 4510.120000000002, 380, 9645, 4453.0, 6290.3, 6634.549999999997, 9479.300000000007, 0.7771758982210444, 0.141295739230285, 0.39037150708007246], "isController": false}, {"data": ["Pre-Clean Delete Book2 Request", 100, 0, 0.0, 5114.56, 1442, 10904, 5078.5, 6984.100000000003, 8338.699999999993, 10890.199999999993, 0.358555308949182, 0.11649195872490561, 0.18010051089649584], "isController": false}, {"data": ["Pre-Clean Delete Book1 Request", 100, 0, 0.0, 5324.1500000000015, 973, 9764, 5071.0, 7963.700000000001, 8350.249999999998, 9762.189999999999, 0.35975105227182785, 0.1168804468557758, 0.1807011266953268], "isController": false}, {"data": ["Login Request", 100, 3, 3.0, 2757.1899999999996, 402, 6002, 2838.5, 3974.0, 4620.049999999998, 5999.969999999999, 0.368298351128282, 0.22437426110143305, 0.11578379413595365], "isController": false}, {"data": ["Add Second Book To Collection Request", 100, 15, 15.0, 4377.659999999999, 379, 11068, 4062.5, 6559.4000000000015, 7586.699999999998, 11056.309999999994, 0.3719241869737273, 0.10357580117118927, 0.1817307294456098], "isController": false}, {"data": ["Get User Collection Request", 100, 3, 3.0, 1796.68, 235, 5600, 1665.0, 2722.2000000000003, 3905.649999999999, 5595.909999999998, 0.3866721831898135, 0.6615794906173994, 0.15759534731862174], "isController": false}, {"data": ["Generate Token Request", 100, 32, 32.0, 7016.960000000003, 1291, 14108, 6889.0, 10708.900000000001, 12136.499999999998, 14100.939999999997, 0.36120512477831035, 0.18516700996203733, 0.11637577613951187], "isController": false}, {"data": ["Verify Book Deleted", 100, 4, 4.0, 2003.7700000000002, 153, 5299, 1996.5, 3439.0, 3676.85, 5297.089999999999, 0.4002065065573836, 0.2453961556663238, 0.163111509288793], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 6,349 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,625 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,137 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,002 milliseconds, but should not have lasted longer than 5,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,397 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,645 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,113 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 5,402 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 12,372 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,644 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 5,208 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 5,191 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,360 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,219 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 12,936 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 4,093 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,955 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,816 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,645 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,675 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 10,179 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,455 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 7,486 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 5,600 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["Assertion failed", 39, 33.333333333333336, 3.5454545454545454], "isController": false}, {"data": ["The operation lasted too long: It took 11,746 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 4,080 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 7,341 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,298 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,834 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 14,108 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["401/Unauthorized", 6, 5.128205128205129, 0.5454545454545454], "isController": false}, {"data": ["The operation lasted too long: It took 7,979 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,221 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 4,144 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,443 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,545 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,342 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 12,148 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 7,287 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,208 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 10,483 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,867 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,681 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 11,447 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 5,799 milliseconds, but should not have lasted longer than 5,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 10,895 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 13,402 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,352 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,665 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,194 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 10,448 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,070 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,896 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,371 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,379 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,076 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 11,918 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 5,414 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,486 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,157 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,422 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,184 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 5,035 milliseconds, but should not have lasted longer than 5,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 9,243 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,336 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 10,734 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,183 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,395 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 4,808 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,172 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 4,819 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 8,785 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}, {"data": ["The operation lasted too long: It took 6,203 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, 0.8547008547008547, 0.09090909090909091], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1100, 117, "Assertion failed", 39, "401/Unauthorized", 6, "The operation lasted too long: It took 6,349 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, "The operation lasted too long: It took 9,625 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, "The operation lasted too long: It took 6,137 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["Get All Books Request", 100, 8, "The operation lasted too long: It took 5,402 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, "The operation lasted too long: It took 4,080 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, "The operation lasted too long: It took 5,414 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, "The operation lasted too long: It took 5,208 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, "The operation lasted too long: It took 4,808 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1], "isController": false}, {"data": ["Add First Book To Collection Request", 100, 23, "Assertion failed", 22, "401/Unauthorized", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["Delete Book Request", 200, 29, "401/Unauthorized", 2, "The operation lasted too long: It took 6,349 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, "The operation lasted too long: It took 6,342 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, "The operation lasted too long: It took 7,287 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1, "The operation lasted too long: It took 6,137 milliseconds, but should not have lasted longer than 6,000 milliseconds.", 1], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Login Request", 100, 3, "The operation lasted too long: It took 6,002 milliseconds, but should not have lasted longer than 5,000 milliseconds.", 1, "The operation lasted too long: It took 5,799 milliseconds, but should not have lasted longer than 5,000 milliseconds.", 1, "The operation lasted too long: It took 5,035 milliseconds, but should not have lasted longer than 5,000 milliseconds.", 1, "", "", "", ""], "isController": false}, {"data": ["Add Second Book To Collection Request", 100, 15, "Assertion failed", 14, "401/Unauthorized", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["Get User Collection Request", 100, 3, "The operation lasted too long: It took 5,191 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, "401/Unauthorized", 1, "The operation lasted too long: It took 5,600 milliseconds, but should not have lasted longer than 4,000 milliseconds.", 1, "", "", "", ""], "isController": false}, {"data": ["Generate Token Request", 100, 32, "The operation lasted too long: It took 8,545 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, "The operation lasted too long: It took 9,625 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, "The operation lasted too long: It took 12,148 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, "The operation lasted too long: It took 9,208 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1, "The operation lasted too long: It took 10,483 milliseconds, but should not have lasted longer than 8,000 milliseconds.", 1], "isController": false}, {"data": ["Verify Book Deleted", 100, 4, "Assertion failed", 3, "401/Unauthorized", 1, "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
