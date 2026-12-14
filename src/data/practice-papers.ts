import type { PaperContent } from "@/components/exam/paper";
import { HINT_Q1A, HINT_Q1B, HINT_Q1C, HINT_Q2_DEPS, HINT_Q2_ERD, HINT_Q2_NF, HINT_Q2_UNF, HINT_Q3A, HINT_Q3B, HINT_Q3C } from "./hints";
import { careQ4, freshQ4 } from "./q4";

const q4note =
  "Answer one option only. All options carry 25 marks. Show the first iteration in full. Keep at least six decimal places in intermediate calculations and report results to four decimal places. Twelve options are given so you can practise every model from the slides.";

function pipelineModel(source: string, sourceBody: string, kafka: string, store: string, spark: string, superset: string) {
  return {
    boxes: [
      { title: "Capture", body: "", x: 12, y: 24, role: "stage" as const },
      { title: source, body: sourceBody, x: 180, y: 24, role: "tool" as const, stage: "Capture" },
      { title: "Ingest", body: "", x: 12, y: 140, role: "stage" as const },
      { title: "Kafka", body: kafka, x: 180, y: 140, role: "tool" as const, stage: "Ingest" },
      { title: "Store", body: "", x: 12, y: 256, role: "stage" as const },
      { title: "MinIO + Iceberg", body: store, x: 180, y: 256, role: "tool" as const, stage: "Store" },
      { title: "Compute", body: "", x: 12, y: 372, role: "stage" as const },
      { title: "Spark", body: spark, x: 180, y: 372, role: "tool" as const, stage: "Compute" },
      { title: "Use", body: "", x: 12, y: 488, role: "stage" as const },
      { title: "Superset", body: superset, x: 180, y: 488, role: "tool" as const, stage: "Use" },
    ],
    edges: [
      { from: 1, to: 3, label: "events" },
      { from: 3, to: 5, label: "land" },
      { from: 5, to: 7, label: "read" },
      { from: 7, to: 9, label: "serve" },
    ],
  };
}

export const freshPaper: PaperContent = {
  prefix: "fc",
  callout:
    "FreshCart delivers groceries from local stores. Couriers scan each product at hand-over and the app records a TempExposure score from 0 to 10 (how long the product sat outside its safe temperature). If the customer sends the product back, Returned is set to 1. FreshCart wants fewer returns, efficient delivery runs and reliable manager reports. Business rules: Each order belongs to one store and uses one courier. Each store belongs to one city. An order can contain several products, but each product code appears at most once within an order. A product code identifies one product name. A courier ID identifies one courier type. Order IDs are unique across the system. Answer all of Questions 1 to 3, then one option of Question 4.",
  q1: [
    {
      id: "fc-q1a",
      label: "(a) Four useful data items",
      marks: "12",
      prompt: "FreshCart wants to reduce returned products. Name four useful data items, including at least one item not in Table 1. For each, give its source and explain why it would help.",
      hint: HINT_Q1A,
      notes: "1. Data item, source, why it helps…",
      answer: [
        {
          ol: [
            "**TempExposure (0 to 10), in Table 1.** Source: the courier app at hand-over. All five returns had a score of 5 or more, and all nine products below 5 were kept, so a threshold alert can trigger a cool bag or a faster route before the product is spoiled.",
            "**Product name and store ID, in Table 1.** Source: the order app and the store master list. Chicken was returned 3 times out of 6, against 1 out of 5 for milk and for lettuce, and Harbour Store had 2 returns out of 4. That points audits at chilled meat and at one store.",
            "**Outside temperature and traffic delay, not in Table 1.** Source: a weather API and a traffic API joined on date and city. It separates heat and long journeys from poor packing at the store.",
            "**Return reason code, not in Table 1.** Source: the customer app when the return is logged. The 0/1 flag hides whether the item was warm, damaged or wrong, and each cause has a different fix.",
          ],
        },
      ],
    },
    {
      id: "fc-q1b",
      label: "(b) Five SMART stages",
      marks: "8",
      prompt: "Briefly state what FreshCart would do at each of the five SMART stages for this aim.",
      hint: HINT_Q1B,
      notes: "Strategy: …",
      answer: [
        {
          ol: [
            "**Strategy.** Cut returned products without slowing deliveries. Stakeholders: store managers, couriers and the customer team. Success: 20% less returned weight next quarter.",
            "**Measure.** Required: TempExposure (returns happen at 5 or more and it is recorded at hand-over, in time to act), product (chilled meat is returned most), StoreID and courier (find problem stores and runs), weight (to measure returned weight), Returned (the outcome to learn from), return reason (says what went wrong) and outside temperature and traffic by city and date (separate heat and delays from poor packing). Excluded: store and city names (the IDs are enough) and customer payment details (they do not affect returns and are sensitive).",
            "**Analyse.** Prediction and segmentation. The analysis will help us predict which products will be returned, and understand which stores and products cause most returns.",
            "**Report.** Couriers get an app alert at hand-over. Store managers get a weekly dashboard of returned weight by store and product. Success is judged by returned weight against the target and by how often the alerts were right.",
            "**Transform.** Based on the analytics, the organisation will send chilled items in cool bags from high-risk stores and warn couriers before exposure gets too high. Every order is scored at hand-over and the dashboard updates weekly. Expected impact: 20% less returned weight and happier customers.",
          ],
        },
      ],
    },
    {
      id: "fc-q1c",
      label: "(c) Ontology",
      marks: "5",
      prompt: "Name two classes and one relationship for a FreshCart ontology. Explain why the relationship is useful when combining data from different systems.",
      hint: HINT_Q1C,
      notes: "Class 1, class 2, relationship, why it helps…",
      answer: [
        "**Classes:** Order and Store. **Relationship:** fulfilledBy (an order is fulfilled by a store).",
        "The courier app stores S23, the finance system writes Harbour Store, and the weather feed uses the city. fulfilledBy maps them onto one Store concept, so returns, sales and weather can be joined without matching names by hand.",
      ],
    },
  ],
  q2: [
    {
      id: "fc-q2a",
      label: "(a) UNF and 1NF",
      marks: "7",
      prompt: "Write the order form in UNF with Products as a repeating group. Use Table 1 to show the corresponding 1NF relation and its key. Relation notation is sufficient. Business rules: Each order belongs to one store and uses one courier. Each store belongs to one city. An order can contain several products, but each product code appears at most once within an order. A product code identifies one product name. A courier ID identifies one courier type. Order IDs are unique across the system.",
      hint: HINT_Q2_UNF,
      notes: "UNF(…) and 1NF(…)",
      answer: [
        "**UNF**",
        { mono: "ORDER_UNF(*OrderID, Date, StoreID, StoreName, CityID, CityName,\n  CourierID, CourierType,\n  { ProductCode, ProductName, Weight_kg, TempExposure, Returned })" },
        "**1NF**",
        { mono: "ORDER_PRODUCT_1NF(*OrderID, *ProductCode, Date, StoreID, StoreName,\n  CityID, CityName, CourierID, CourierType, ProductName,\n  Weight_kg, TempExposure, Returned)" },
      ],
    },
    {
      id: "fc-q2b",
      label: "(b) 2NF, 3NF and two dependencies",
      marks: "13",
      prompt: "Normalise the 1NF relation to 3NF. Show the 2NF stage, then list the final 3NF relations. Mark all primary and foreign keys. Briefly explain two dependencies that caused a split.",
      hint: [...HINT_Q2_NF, ...HINT_Q2_DEPS],
      notes: "2NF, then 3NF, then the two dependencies…",
      answer: [
        "**2NF**",
        { mono: "ORDERS(*OrderID, Date, StoreID, StoreName, CityID, CityName,\n  CourierID, CourierType)\nPRODUCT(*ProductCode, ProductName)\nORDER_ITEM(*#OrderID, *#ProductCode, Weight_kg, TempExposure, Returned)" },
        "**3NF**",
        { mono: "CITY(*CityID, CityName)\nSTORE(*StoreID, StoreName, #CityID)\nCOURIER(*CourierID, CourierType)\nORDERS(*OrderID, Date, #StoreID, #CourierID)\nPRODUCT(*ProductCode, ProductName)\nORDER_ITEM(*#OrderID, *#ProductCode, Weight_kg, TempExposure, Returned)" },
        "**Partial:** in 1NF the key is (OrderID, ProductCode), but ProductName depends only on ProductCode. Moving it to PRODUCT stops the name repeating on every order.",
        "**Transitive:** in ORDERS, StoreName and CityID depend on StoreID, and CityName depends on CityID, not directly on OrderID. STORE and CITY remove the chain. CourierType depends on CourierID in the same way, so COURIER is split out.",
      ],
    },
    {
      id: "fc-q2c",
      label: "(c) ERD",
      marks: "5",
      prompt: "Draw a simple ERD for your 3NF design. Show the relationships and their cardinalities.",
      hint: HINT_Q2_ERD,
      notes: "Each relationship and its cardinality…",
      answer: [
        {
          ul: [
            "CITY has STORE: 1 to 0..*, #CityID in STORE",
            "STORE fulfils ORDERS: 1 to 0..*, #StoreID in ORDERS",
            "COURIER delivers ORDERS: 1 to 0..*, #CourierID in ORDERS",
            "ORDERS contains ORDER_ITEM: 1 to 1..*, *#OrderID",
            "PRODUCT appears in ORDER_ITEM: 1 to 0..*, *#ProductCode",
          ],
        },
      ],
    },
  ],
  erd: {
    presets: ["CITY", "STORE", "COURIER", "ORDERS", "PRODUCT", "ORDER_ITEM"],
    boxes: [
      { title: "CITY", body: "*CityID\nCityName", x: 24, y: 24 },
      { title: "STORE", body: "*StoreID\nStoreName\n#CityID", x: 280, y: 24 },
      { title: "COURIER", body: "*CourierID\nCourierType", x: 24, y: 200 },
      { title: "ORDERS", body: "*OrderID\nDate\n#StoreID\n#CourierID", x: 300, y: 190 },
      { title: "PRODUCT", body: "*ProductCode\nProductName", x: 24, y: 380 },
      { title: "ORDER_ITEM", body: "*#OrderID\n*#ProductCode\nWeight_kg\nTempExposure\nReturned", x: 300, y: 370 },
    ],
    edges: [
      { from: 0, to: 1, label: "has 1–0..*" },
      { from: 1, to: 3, label: "fulfils 1–0..*" },
      { from: 2, to: 3, label: "delivers 1–0..*" },
      { from: 3, to: 5, label: "contains 1–1..*" },
      { from: 4, to: 5, label: "appears in 1–0..*" },
    ],
  },
  q3: [
    {
      id: "fc-q3a",
      label: "(a) Pipeline",
      marks: "15",
      prompt: "Draw a pipeline from FreshCart's courier app records to a manager's report. Name a suitable tool or technology at four stages and give one reason for each choice.",
      hint: HINT_Q3A,
      notes: "Stage, tool and one reason each…",
      answer: [
        {
          ul: [
            "**Ingest: Kafka.** Takes hand-over scans from every courier as a stream, does not lose events, and can replay them if a job fails.",
            "**Store: MinIO + Iceberg (or HDFS).** Holds growing scan logs cheaply, with ACID tables and room for the schema to change.",
            "**Compute: Spark.** Cleans scans, joins returns and weather, and aggregates return rates or trains the model in parallel.",
            "**Use: Superset (or Power BI).** Interactive dashboards of returned weight by product, store and city, with alerts.",
            "**Orchestration: Airflow.** Schedules the jobs and the quality checks.",
          ],
        },
      ],
    },
    {
      id: "fc-q3b",
      label: "(b) Star schema",
      marks: "6",
      prompt: "For a data warehouse that reports returned weight by product and store, state the grain of one fact table, one measure and two dimensions.",
      hint: HINT_Q3B,
      notes: "Grain, measure, dimension 1, dimension 2…",
      answer: [
        "**Fact_OrderItem grain:** one row per product on an order (OrderID + ProductCode).",
        "**Measure:** ReturnedWeight_kg = Weight_kg × Returned.",
        "**Dim_Product:** ProductCode, ProductName. **Dim_Store:** StoreID, StoreName, CityID, CityName.",
      ],
    },
    {
      id: "fc-q3c",
      label: "(c) Quality and protection",
      marks: "4",
      prompt: "State one check for data quality and one measure to protect the data. Explain briefly why each is needed.",
      hint: HINT_Q3C,
      notes: "Check and why. Protection and why.",
      answer: [
        "**Quality: range and key checks before load.** Reject TempExposure outside 0 to 10, non-positive weight, Returned outside {0, 1} and unknown codes. One typo would distort the return rate.",
        "**Protection: RBAC plus encryption.** TLS from the courier app, AES-256 at rest, and only the customer team can change Returned. Orders link to customer addresses, so access must be limited.",
      ],
    },
  ],
  pipeline: pipelineModel("Courier app", "Hand-over scans", "Replayable scan events", "Raw scans and tables", "Join returns, weather", "Returns by product"),
  q4note,
  q4: freshQ4,
};

export const carePaper: PaperContent = {
  prefix: "cr",
  callout:
    "CareLab collects patient samples from clinics and drives them to a central laboratory. A courier records each test tube and a DelayScore from 0 to 10 (how late and how warm the trip was). The lab later sets Invalid to 1 if the sample cannot be tested. CareLab wants fewer invalid samples, efficient courier runs and reliable reports. Business rules: Each visit belongs to one clinic and uses one courier. Each clinic belongs to one region. A visit can contain several tests, but each test code appears at most once within a visit. A test code identifies one test name. A courier ID identifies one courier type. Visit IDs are unique across the system. Answer all of Questions 1 to 3, then one option of Question 4.",
  q1: [
    {
      id: "cr-q1a",
      label: "(a) Four useful data items",
      marks: "12",
      prompt: "CareLab wants to reduce invalid samples. Name four useful data items, including at least one item not in Table 1. For each, give its source and explain why it would help.",
      hint: HINT_Q1A,
      notes: "1. Data item, source, why it helps…",
      answer: [
        {
          ol: [
            "**DelayScore (0 to 10), in Table 1.** Source: the courier app. All seven samples below 5 were valid, and 7 of the 9 samples at 5 or above were invalid, so a delay alert can trigger a faster route or a cool box.",
            "**Courier type and test name, in Table 1.** Source: the courier roster and the test catalogue. Car runs had 4 invalid out of 6. Blood count had 3 out of 6 and urine culture 3 out of 5, against 1 out of 5 for glucose. That shows where to change packing or routes.",
            "**Outside temperature and traffic, not in Table 1.** Source: weather and traffic APIs joined on date and region. Heat and jams raise delay but need a different fix from a slow courier.",
            "**Lab rejection reason, not in Table 1.** Source: the laboratory information system. The 0/1 flag hides whether the tube was clotted, leaked or too warm.",
          ],
        },
      ],
    },
    {
      id: "cr-q1b",
      label: "(b) Five SMART stages",
      marks: "8",
      prompt: "Briefly state what CareLab would do at each of the five SMART stages for this aim.",
      hint: HINT_Q1B,
      notes: "Strategy: …",
      answer: [
        {
          ol: [
            "**Strategy.** Halve the invalid-sample rate without longer courier runs. Stakeholders: clinic managers, couriers and the laboratory. Success: invalid rate cut by 50% within six months.",
            "**Measure.** Required: DelayScore (samples below 5 were all valid and it is recorded during the trip, in time to act), test name (some tests fail more), ClinicID and courier type (find problem clinics and transport), Invalid (the outcome to learn from), lab rejection reason (says what went wrong) and outside temperature and traffic by region and date (separate heat and jams from slow couriers). Excluded: clinic and region names (the IDs are enough) and patient names and diagnoses (not needed, and they are sensitive health data).",
            "**Analyse.** Prediction and segmentation. The analysis will help us predict which samples will become invalid, and understand which clinics, tests and courier types cause most invalid samples.",
            "**Report.** Couriers get an app alert when the delay is too high. Clinic and lab managers get a weekly dashboard of invalid rate by test, clinic and courier type. Success is judged by the invalid rate against the target and by how often the alerts were right.",
            "**Transform.** Based on the analytics, the organisation will re-route late runs and give cool boxes to car couriers. Every run is scored as it happens and the dashboard updates weekly. Expected impact: half the invalid samples and fewer repeat visits for patients.",
          ],
        },
      ],
    },
    {
      id: "cr-q1c",
      label: "(c) Ontology",
      marks: "5",
      prompt: "Name two classes and one relationship for a CareLab ontology. Explain why the relationship is useful when combining data from different systems.",
      hint: HINT_Q1C,
      notes: "Class 1, class 2, relationship, why it helps…",
      answer: [
        "**Classes:** Sample and Clinic. **Relationship:** collectedAt (a sample is collected at a clinic).",
        "The courier app stores C33, the lab system writes Bay Clinic, and the clinic's own system uses its licence number. collectedAt links all of them to one Clinic concept, so lab results can be traced back to clinics without manual matching.",
      ],
    },
  ],
  q2: [
    {
      id: "cr-q2a",
      label: "(a) UNF and 1NF",
      marks: "7",
      prompt: "Write the visit form in UNF with Tests as a repeating group. Use Table 1 to show the corresponding 1NF relation and its key. Relation notation is sufficient. Business rules: Each visit belongs to one clinic and uses one courier. Each clinic belongs to one region. A visit can contain several tests, but each test code appears at most once within a visit. A test code identifies one test name. A courier ID identifies one courier type. Visit IDs are unique across the system.",
      hint: HINT_Q2_UNF,
      notes: "UNF(…) and 1NF(…)",
      answer: [
        "**UNF**",
        { mono: "VISIT_UNF(*VisitID, Date, ClinicID, ClinicName, RegionID, RegionName,\n  CourierID, CourierType,\n  { TestCode, TestName, Volume_ml, DelayScore, Invalid })" },
        "**1NF**",
        { mono: "VISIT_TEST_1NF(*VisitID, *TestCode, Date, ClinicID, ClinicName,\n  RegionID, RegionName, CourierID, CourierType, TestName,\n  Volume_ml, DelayScore, Invalid)" },
      ],
    },
    {
      id: "cr-q2b",
      label: "(b) 2NF, 3NF and two dependencies",
      marks: "13",
      prompt: "Normalise the 1NF relation to 3NF. Show the 2NF stage, then list the final 3NF relations. Mark all primary and foreign keys. Briefly explain two dependencies that caused a split.",
      hint: [...HINT_Q2_NF, ...HINT_Q2_DEPS],
      notes: "2NF, then 3NF, then the two dependencies…",
      answer: [
        "**2NF**",
        { mono: "VISIT(*VisitID, Date, ClinicID, ClinicName, RegionID, RegionName,\n  CourierID, CourierType)\nTEST(*TestCode, TestName)\nVISIT_TEST(*#VisitID, *#TestCode, Volume_ml, DelayScore, Invalid)" },
        "**3NF**",
        { mono: "REGION(*RegionID, RegionName)\nCLINIC(*ClinicID, ClinicName, #RegionID)\nCOURIER(*CourierID, CourierType)\nVISIT(*VisitID, Date, #ClinicID, #CourierID)\nTEST(*TestCode, TestName)\nVISIT_TEST(*#VisitID, *#TestCode, Volume_ml, DelayScore, Invalid)" },
        "**Partial:** TestName depends only on TestCode, part of the key (VisitID, TestCode). TEST removes the repeated name.",
        "**Transitive:** in VISIT, ClinicName and RegionID depend on ClinicID, and RegionName depends on RegionID, not directly on VisitID. CLINIC and REGION remove the chain. CourierType depends on CourierID, so COURIER is split out too.",
      ],
    },
    {
      id: "cr-q2c",
      label: "(c) ERD",
      marks: "5",
      prompt: "Draw a simple ERD for your 3NF design. Show the relationships and their cardinalities.",
      hint: HINT_Q2_ERD,
      notes: "Each relationship and its cardinality…",
      answer: [
        {
          ul: [
            "REGION contains CLINIC: 1 to 0..*, #RegionID in CLINIC",
            "CLINIC hosts VISIT: 1 to 0..*, #ClinicID in VISIT",
            "COURIER serves VISIT: 1 to 0..*, #CourierID in VISIT",
            "VISIT includes VISIT_TEST: 1 to 1..*, *#VisitID",
            "TEST is run in VISIT_TEST: 1 to 0..*, *#TestCode",
          ],
        },
      ],
    },
  ],
  erd: {
    presets: ["REGION", "CLINIC", "COURIER", "VISIT", "TEST", "VISIT_TEST"],
    boxes: [
      { title: "REGION", body: "*RegionID\nRegionName", x: 24, y: 24 },
      { title: "CLINIC", body: "*ClinicID\nClinicName\n#RegionID", x: 280, y: 24 },
      { title: "COURIER", body: "*CourierID\nCourierType", x: 24, y: 200 },
      { title: "VISIT", body: "*VisitID\nDate\n#ClinicID\n#CourierID", x: 300, y: 190 },
      { title: "TEST", body: "*TestCode\nTestName", x: 24, y: 380 },
      { title: "VISIT_TEST", body: "*#VisitID\n*#TestCode\nVolume_ml\nDelayScore\nInvalid", x: 300, y: 370 },
    ],
    edges: [
      { from: 0, to: 1, label: "contains 1–0..*" },
      { from: 1, to: 3, label: "hosts 1–0..*" },
      { from: 2, to: 3, label: "serves 1–0..*" },
      { from: 3, to: 5, label: "includes 1–1..*" },
      { from: 4, to: 5, label: "is run in 1–0..*" },
    ],
  },
  q3: [
    {
      id: "cr-q3a",
      label: "(a) Pipeline",
      marks: "15",
      prompt: "Draw a pipeline from CareLab's courier records and lab results to a manager's report. Name a suitable tool or technology at four stages and give one reason for each choice.",
      hint: HINT_Q3A,
      notes: "Stage, tool and one reason each…",
      answer: [
        {
          ul: [
            "**Ingest: Kafka.** One stream for courier scans and lab results, so neither source loses events and both can be replayed.",
            "**Store: MinIO + Iceberg (or HDFS).** Cheap storage for raw events plus ACID tables, with time travel to audit what a report showed on a given day.",
            "**Compute: Spark.** Joins each lab result to its courier trip, then builds invalid rates or trains the model.",
            "**Use: Superset (or Power BI).** Dashboards of invalid samples by test, clinic and courier type.",
            "**Orchestration: Airflow.** Runs the nightly joins and the quality checks.",
          ],
        },
      ],
    },
    {
      id: "cr-q3b",
      label: "(b) Star schema",
      marks: "6",
      prompt: "For a data warehouse that reports the number of invalid samples by test and clinic, state the grain of one fact table, one measure and two dimensions.",
      hint: HINT_Q3B,
      notes: "Grain, measure, dimension 1, dimension 2…",
      answer: [
        "**Fact_VisitTest grain:** one row per test tube in a visit (VisitID + TestCode).",
        "**Measure:** InvalidCount = Invalid (0 or 1). Its sum is the number of invalid samples, and it adds up across tests and clinics.",
        "**Dim_Test:** TestCode, TestName. **Dim_Clinic:** ClinicID, ClinicName, RegionID, RegionName.",
      ],
    },
    {
      id: "cr-q3c",
      label: "(c) Quality and protection",
      marks: "4",
      prompt: "State one check for data quality and one measure to protect the data. Explain briefly why each is needed.",
      hint: HINT_Q3C,
      notes: "Check and why. Protection and why.",
      answer: [
        "**Quality: range and key checks before load.** Reject DelayScore outside 0 to 10, non-positive volume, Invalid outside {0, 1} and unknown codes. A wrong row would change the invalid rate.",
        "**Protection: pseudonymise patient IDs, plus RBAC and encryption.** Analysts see a coded ID, only lab staff can set Invalid, and data is encrypted in transit and at rest. Samples are patient health data.",
      ],
    },
  ],
  pipeline: pipelineModel("Courier app + lab system", "Trips and results", "Scans and lab results", "Raw events and tables", "Join result to trip", "Invalid by test"),
  q4note,
  q4: careQ4,
};
