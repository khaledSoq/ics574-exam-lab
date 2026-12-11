import { DiagramBoard } from "./board";
import { CityCalculations } from "./calc";
import { Notes } from "./practice";
import { Bullet, Callout, Mono, Part, Prompt, Reveal, Section, Hint } from "./ui";

export function CityLoopExam() {
  return (
    <div>
      <Callout>
        CityLoop collects sorted recyclables. Staff log each material on a phone, record a moisture index from 0 to 10, and the depot later sets Rejected to 1 or 0. The aim is fewer rejected loads, efficient runs, and reliable manager reports. Answer all of Questions 1–3. In Question 4 answer Option A or Option B, not both. Keep at least six decimal places while you calculate, and report to four decimal places.
      </Callout>

      <Section id="cl-q1" kicker="Question 1" title="Data and planning" marks="25">
        <Part id="cl-q1a" label="(a) Four useful data items" marks="12">
          <Prompt>
            Name four useful data items that would help CityLoop reduce rejected materials. At least one item must not be in Table 1. For each, give the source and explain why it helps.
          </Prompt>
          <Hint>
            <Bullet
              items={[
                "Do not only list column names. Each item is three parts: the data, where it comes from, and how it reduces rejections.",
                "Item 1, in the table: pick the numeric column whose high values sit next to Rejected = 1. That is the early-warning score.",
                "Item 2, in the table: pair a category with a place (material and facility) so you can see which sites and streams fail most often.",
                "Item 3, external: join weather or humidity on date and zone. That separates rain on the bins from bad indoor storage.",
                "Item 4, missing from the table: the binary flag does not say why a load failed. A rejection reason code does.",
              ]}
            />
          </Hint>
          <Notes storageKey="cl-q1a" placeholder="1. Data item — source — why it helps…" />
          <Reveal>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                <strong>Moisture index (0–10).</strong> Source: CityLoop mobile app, measured at pickup. High readings (6–9) line up with Rejected = 1, especially paper and metal, so crews can set a threshold and act before the depot.
              </li>
              <li>
                <strong>Material code and facility ID.</strong> Source: mobile app and facility master records. Rejection linked to site and stream shows high-risk places (Riverside, Market Hub) and problem materials (paper) for targeted audits.
              </li>
              <li>
                <strong>Rainfall and humidity, not in Table 1.</strong> Source: a weather feed joined on zone and date. It shows whether wet loads come from outdoor exposure or from the facility itself.
              </li>
              <li>
                <strong>Depot rejection reason code, not in Table 1.</strong> Source: depot inspection log. The 0/1 flag hides the cause (moisture, grease, mis-sort). The reason tells staff what to fix.
              </li>
            </ol>
          </Reveal>
        </Part>

        <Part id="cl-q1b" label="(b) Five SMART stages" marks="8">
          <Prompt>State what CityLoop would do at each SMART stage for this aim.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Strategy = business understanding. State the goal, the people involved, and a number you can measure (for example cut rejected weight by 20%).",
                "Measure = data understanding and preparation. Name only the fields you need, including the reason code and weather, and say how you will check ranges.",
                "Analyse = modelling. Name two techniques: a classifier for Rejected, and clustering or aggregation for high-risk sites.",
                "Report = evaluation. Dashboards of the KPI by facility, material, and moisture band, plus a check that the model beats the baseline.",
                "Transform = deployment. Change the daily job: a phone warning when moisture is too high, better bins at the worst sites, and scoring that keeps running.",
              ]}
            />
          </Hint>
          <Notes storageKey="cl-q1b" placeholder="Strategy: …" />
          <Reveal>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                <strong>Strategy.</strong> Lower the rejected-material rate and wasted depot trips without slowing collections. Depot managers, crews, and facilities agree a target such as 20% less rejected weight next quarter.
              </li>
              <li>
                <strong>Measure.</strong> Keep moisture, material, weight, facility, vehicle, and date, plus rejection reasons and weather. Drop unused fields. Check that moisture is between 0 and 10.
              </li>
              <li>
                <strong>Analyse.</strong> Logistic regression predicts rejection from moisture and material. K-means (or simple rates) groups facilities into low- and high-moisture risk.
              </li>
              <li>
                <strong>Report.</strong> Dashboards of rejected weight and rejection rate by facility, material, and moisture band, with alerts, and a check of model accuracy against the target.
              </li>
              <li>
                <strong>Transform.</strong> Warn the crew on the phone when moisture crosses the material limit, upgrade uncovered storage at weak sites, and rescore new collections every day.
              </li>
            </ol>
          </Reveal>
        </Part>

        <Part id="cl-q1c" label="(c) Ontology" marks="5">
          <Prompt>Name two classes and one relationship. Explain why that relationship helps when data comes from different systems.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Pick two real-world nouns, not column nicknames. Collection and Facility are the natural pair here.",
                "Name the link with a verb: a Collection is collectedFrom a Facility.",
                "For the value: phones store a facility code, the depot stores a name, and weather uses a zone. The relationship ties those identifiers to one shared idea of Facility, so you do not reconcile them by hand.",
              ]}
            />
          </Hint>
          <Notes storageKey="cl-q1c" placeholder="Class 1, class 2, relationship, why it helps…" />
          <Reveal>
            <p>
              <strong>Classes:</strong> Collection and Facility. <strong>Relationship:</strong> collectedFrom (a collection is collected from a facility).
            </p>
            <p className="mt-2">
              The phone stores F11, the depot writes “Riverside Centre”, and a weather feed uses the zone. collectedFrom maps all of those onto one Facility concept, so the systems can be joined and queried without a manual lookup each time.
            </p>
          </Reveal>
        </Part>
      </Section>

      <Section id="cl-q2" kicker="Question 2" title="Data modelling" marks="25">
        <Part id="cl-q2a" label="(a) UNF and 1NF" marks="7">
          <Prompt>
            Write the collection form in UNF with Materials as a repeating group. Use Table 1 to show the corresponding 1NF relation and its key. Relation notation is sufficient. Business rules: Each collection belongs to one facility and uses one vehicle. Each facility belongs to one zone. A collection can contain several materials, but each material code appears at most once within a collection. A material code identifies one material name. A vehicle ID identifies one vehicle type. Collection IDs are unique across the system.
          </Prompt>
          <Hint>
            <Bullet
              items={[
                "Read the rules first. Several materials per collection is why Materials is a repeating group. Collection IDs being unique is why Collection ID alone keys the parent.",
                "Bucket 1 is the repeating parent: Collection ID plus everything that stays the same on both material rows (date, facility, zone, vehicle).",
                "Bucket 3 is the repeating child: material code and name.",
                "Bucket 4 is what is measured on the pair: weight, moisture, rejected.",
                "UNF keeps the child inside braces. 1NF removes the group, so the key becomes Collection ID + Material code, because that pair is unique.",
              ]}
            />
          </Hint>
          <Notes storageKey="cl-q2a" placeholder="UNF(…) and 1NF(…)" />
          <Reveal>
            <p className="mb-2 font-semibold">UNF: repeating Materials group</p>
            <Mono>
              {`COLLECTION_UNF(*CollectionID, Date, FacilityID, FacilityName,
  ZoneID, ZoneName, VehicleID, VehicleType,
  { MaterialCode, MaterialName, Weight_kg, MoistureIndex, Rejected })`}
            </Mono>
            <p className="mt-3 mb-2 font-semibold">1NF: one row per material, composite key</p>
            <Mono>
              {`COLLECTION_MATERIAL_1NF(*CollectionID, *MaterialCode, Date,
  FacilityID, FacilityName, ZoneID, ZoneName, VehicleID, VehicleType,
  MaterialName, Weight_kg, MoistureIndex, Rejected)`}
            </Mono>
          </Reveal>
        </Part>

        <Part id="cl-q2b" label="(b) 2NF, 3NF, and two dependencies" marks="13">
          <Prompt>Take the 1NF relation to 3NF. Show 2NF, then the final 3NF relations. Mark every primary key (*) and foreign key (#). Briefly explain two dependencies that forced a split.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Partial dependency (1NF to 2NF): an attribute that depends on only one part of the composite key. Material name depends only on material code, and the collection columns depend only on collection ID. Move them out. Leave weight, moisture, and rejected on the bridge.",
                "Transitive dependency (2NF to 3NF): a non-key attribute depends on another non-key attribute. Facility name and zone ID depend on facility ID; zone name depends on zone ID; vehicle type depends on vehicle ID. Extract ZONE, FACILITY, and VEHICLE.",
                "Key rule: every non-key attribute depends on the key, the whole key, and nothing but the key.",
              ]}
            />
          </Hint>
          <Notes storageKey="cl-q2b" placeholder="2NF relations, then 3NF, then the two dependencies…" />
          <Reveal>
            <p className="mb-2 font-semibold">2NF — partial dependencies removed</p>
            <Mono>
              {`COLLECTION(*CollectionID, Date, FacilityID, FacilityName, ZoneID,
  ZoneName, VehicleID, VehicleType)
MATERIAL(*MaterialCode, MaterialName)
COLLECTION_MATERIAL(*#CollectionID, *#MaterialCode,
  Weight_kg, MoistureIndex, Rejected)`}
            </Mono>
            <p className="mt-3 mb-2 font-semibold">3NF</p>
            <Mono>
              {`ZONE(*ZoneID, ZoneName)
FACILITY(*FacilityID, FacilityName, #ZoneID)
VEHICLE(*VehicleID, VehicleType)
COLLECTION(*CollectionID, Date, #FacilityID, #VehicleID)
MATERIAL(*MaterialCode, MaterialName)
COLLECTION_MATERIAL(*#CollectionID, *#MaterialCode,
  Weight_kg, MoistureIndex, Rejected)`}
            </Mono>
            <p className="mt-3">
              <strong>Partial:</strong> in 1NF the key is (CollectionID, MaterialCode), but MaterialName depends only on MaterialCode. Moving it to MATERIAL stops the name being copied on every collection.
            </p>
            <p className="mt-2">
              <strong>Transitive:</strong> in COLLECTION, FacilityName and ZoneID depend on FacilityID, and ZoneName depends on ZoneID, not directly on CollectionID. FACILITY and ZONE remove that chain. VehicleType depends on VehicleID the same way.
            </p>
          </Reveal>
        </Part>

        <Part id="cl-q2c" label="(c) ERD" marks="5">
          <Prompt>Draw the ERD for your 3NF design. Show entities, keys, and cardinalities (1, 0..*, 1..*).</Prompt>
          <Hint>
            <Bullet
              items={[
                "One box per 3NF relation. Put * attributes at the top and # attributes at the bottom.",
                "Draw a line wherever a # foreign key points at a * primary key.",
                "The primary-key side is always 1. The foreign-key side is 0..* or 1..*. A collection must include at least one material, so that side is 1..*.",
                "Open the full-page board. Drag to move. Tap a box to edit keys. Link parent, then child.",
              ]}
            />
          </Hint>
          <DiagramBoard
            variant="erd"
            storageKey="cl-erd"
            title="ERD drawing"
            help="Drag a box to move it. Tap a box to type its keys. Link the parent to the child."
            edgeDefault="1 — 0..*"
            presets={["ZONE", "FACILITY", "VEHICLE", "COLLECTION", "MATERIAL", "COLLECTION_MATERIAL"]}
            model={{
              boxes: [
                { title: "ZONE", body: "*ZoneID\nZoneName", x: 24, y: 24 },
                { title: "FACILITY", body: "*FacilityID\nFacilityName\n#ZoneID", x: 280, y: 24 },
                { title: "VEHICLE", body: "*VehicleID\nVehicleType", x: 24, y: 200 },
                { title: "COLLECTION", body: "*CollectionID\nDate\n#FacilityID\n#VehicleID", x: 300, y: 190 },
                { title: "MATERIAL", body: "*MaterialCode\nMaterialName", x: 24, y: 380 },
                { title: "COLLECTION_MATERIAL", body: "*#CollectionID\n*#MaterialCode\nWeight_kg\nMoistureIndex\nRejected", x: 300, y: 370 },
              ],
              edges: [
                { from: 0, to: 1, label: "contains 1–0..*" },
                { from: 1, to: 3, label: "originates 1–0..*" },
                { from: 2, to: 3, label: "performs 1–0..*" },
                { from: 3, to: 5, label: "includes 1–1..*" },
                { from: 4, to: 5, label: "recorded in 1–0..*" },
              ],
            }}
          />
          <Notes storageKey="cl-q2c" placeholder="If drawing is awkward, list each relationship and its cardinality here." />
          <Reveal>
            <ul className="space-y-1">
              <li>ZONE contains FACILITY — 1 to 0..* — #ZoneID in FACILITY</li>
              <li>FACILITY originates COLLECTION — 1 to 0..* — #FacilityID in COLLECTION</li>
              <li>VEHICLE performs COLLECTION — 1 to 0..* — #VehicleID in COLLECTION</li>
              <li>COLLECTION includes COLLECTION_MATERIAL — 1 to 1..* — *#CollectionID</li>
              <li>MATERIAL is recorded in COLLECTION_MATERIAL — 1 to 0..* — *#MaterialCode</li>
            </ul>
            <p className="mt-2 text-muted">Sample drops this diagram onto the board.</p>
          </Reveal>
        </Part>
      </Section>

      <Section id="cl-q3" kicker="Question 3" title="Pipeline and data warehouse" marks="25">
        <Part id="cl-q3a" label="(a) Pipeline" marks="15">
          <Prompt>Draw a pipeline from the mobile records to a manager’s report. Name a suitable tool at four stages and give one reason for each.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Open the full-page board. The only stages are Capture, Ingest, Store, Compute, and Use.",
                "Tap a stage and type the tool yourself. Then link the tools in the order the data moves.",
                "Ingest: a stream that will not lose mobile events. Kafka is the usual choice because it is distributed, fault-tolerant, and replayable.",
                "Store: cheap scale plus reliable tables. MinIO with Iceberg (or HDFS) gives files plus ACID and schema change.",
                "Compute: Spark cleans, joins depot outcomes to mobile rows, and aggregates or trains a model.",
                "Use: Superset (or Power BI) so a manager can slice rejected weight by facility, zone, and material.",
              ]}
            />
          </Hint>
          <DiagramBoard
            variant="pipeline"
            storageKey="cl-pipe2"
            title="Pipeline drawing"
            help="Tap a stage and type the tool. Drag boxes to arrange them. Link tools in the order data moves. X returns to the question."
            model={{
              boxes: [
                { title: "Capture", body: "", x: 12, y: 24, role: "stage" },
                { title: "Mobile app", body: "Collection records", x: 180, y: 24, role: "tool", stage: "Capture" },
                { title: "Ingest", body: "", x: 12, y: 140, role: "stage" },
                { title: "Kafka", body: "Replayable mobile events", x: 180, y: 140, role: "tool", stage: "Ingest" },
                { title: "Store", body: "", x: 12, y: 256, role: "stage" },
                { title: "MinIO + Iceberg", body: "Raw logs and tables", x: 180, y: 256, role: "tool", stage: "Store" },
                { title: "Compute", body: "", x: 12, y: 372, role: "stage" },
                { title: "Spark", body: "Clean, join, aggregate", x: 180, y: 372, role: "tool", stage: "Compute" },
                { title: "Use", body: "", x: 12, y: 488, role: "stage" },
                { title: "Superset", body: "Manager dashboards", x: 180, y: 488, role: "tool", stage: "Use" },
              ],
              edges: [
                { from: 1, to: 3, label: "events" },
                { from: 3, to: 5, label: "land" },
                { from: 5, to: 7, label: "read" },
                { from: 7, to: 9, label: "serve" },
              ],
            }}
          />
          <Notes storageKey="cl-q3a" placeholder="Stage, tool, and one reason each…" />
          <Reveal>
            <ul className="space-y-2">
              <li><strong>Ingest — Kafka.</strong> Takes collection events from every van in real time and can replay them if a job fails.</li>
              <li><strong>Store — MinIO + Iceberg (or HDFS).</strong> Holds growing logs cheaply, with ACID tables and room for the schema to change.</li>
              <li><strong>Compute — Spark.</strong> Cleans and joins depot rejections to mobile rows, then builds the rejection totals or a model.</li>
              <li><strong>Use — Superset (or Power BI).</strong> Interactive rejected-weight and moisture views by facility, zone, and material.</li>
              <li><strong>Orchestration — Airflow.</strong> Schedules the jobs and the quality checks across those stages.</li>
            </ul>
          </Reveal>
        </Part>

        <Part id="cl-q3b" label="(b) Star schema" marks="6">
          <Prompt>For rejected weight by material and facility, state the grain of one fact table, one measure, and two dimensions.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Grain is the lowest row in the sample: one material inside one collection (Collection ID + Material code).",
                "The measure must be additive. Rejected weight = Weight kg × Rejected. Summing it answers the question.",
                "The two dimensions are the two “by” nouns: Dim_Material and Dim_Facility. Put the hierarchy (zone) on the facility dimension so you can roll up.",
              ]}
            />
          </Hint>
          <Notes storageKey="cl-q3b" placeholder="Grain, measure, dimension 1, dimension 2…" />
          <Reveal>
            <p><strong>Fact_MaterialCollection grain:</strong> one row per material on a collection (CollectionID + MaterialCode).</p>
            <p className="mt-2"><strong>Measure:</strong> RejectedWeight_kg = Weight_kg × Rejected. It sums across materials and facilities.</p>
            <p className="mt-2"><strong>Dim_Material:</strong> MaterialCode, MaterialName.</p>
            <p className="mt-2"><strong>Dim_Facility:</strong> FacilityID, FacilityName, ZoneID, ZoneName.</p>
          </Reveal>
        </Part>

        <Part id="cl-q3c" label="(c) Quality and protection" marks="4">
          <Prompt>State one data-quality check and one way to protect the data. Say why each is needed.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Quality: check the domain before the warehouse load. Moisture is 0 to 10, weight is positive, Rejected is 0 or 1, and the facility and material keys exist. Otherwise a typo such as moisture 80 moves the KPI.",
                "Protection: encrypt the phone link (TLS) and the store (AES-256), and use roles so only depot staff can change Rejected. Analysts get read-only reports. Otherwise someone can rewrite the audit outcome.",
              ]}
            />
          </Hint>
          <Notes storageKey="cl-q3c" placeholder="Quality check and why. Protection and why." />
          <Reveal>
            <p>
              <strong>Quality — range and key checks.</strong> Reject moisture outside 0–10, non-positive weight, Rejected outside {"{0, 1}"}, and unknown facility or material codes before load. A bad key or a mistyped score would distort rejection totals and any model.
            </p>
            <p className="mt-2">
              <strong>Protection — RBAC plus encryption.</strong> TLS on the way in, AES-256 at rest, write access to Rejected limited to depot staff, managers read-only. That stops tampering with the rejection flag and protects facility and crew records.
            </p>
          </Reveal>
        </Part>
      </Section>

      <Section id="cl-q4" kicker="Question 4" title="Model calculation: choose one option" marks="25">
        <CityCalculations />
      </Section>
    </div>
  );
}
