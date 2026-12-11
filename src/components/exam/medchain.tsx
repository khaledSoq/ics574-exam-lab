import { DiagramBoard } from "./board";
import { MedCalculations } from "./calc";
import { Notes } from "./practice";
import { Bullet, Callout, Mono, Part, Prompt, Reveal, Section, Hint } from "./ui";

export function MedChainExam() {
  return (
    <div>
      <Callout>
        MedChain moves temperature-sensitive vaccines in refrigerated vans. A high thermal risk score, and Spoiled = 1, means the hospital dock rejected the batch. The aim is less spoilage without slowing delivery. This is the mock paper: same four questions, new nouns. Options C to L are extra calculation practice on the same eight rows.
      </Callout>

      <Section id="med-q1" kicker="Question 1" title="Data and planning" marks="25">
        <Part id="med-q1a" label="(a) Four useful data items" marks="12">
          <Prompt>Select four useful data items. For each, state the source and how it helps reduce batch spoilage. Use Table 1, external feeds, and operational logs.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Same four slots as the playbook. Swap the nouns: outcome is Spoiled, the score is ThermalRiskScore, the place is the hub, the category is the drug.",
                "Item 1 in the table: the score that sits next to Spoiled = 1. Say it comes from the in-van IoT sensor, and that a live alert can cool the cabin before the batch is lost.",
                "Item 2 in the table: drug category with hub, so you can see which products and docks fail.",
                "Item 3 external: weather and traffic joined on dispatch date and region. Heat and delays are not the same fault as a broken compressor.",
                "Item 4 missing from the table: a spoilage reason code from the dock. The 0/1 flag does not say compressor, door left open, or packaging.",
              ]}
            />
          </Hint>
          <Notes storageKey="med-q1a" placeholder="1. Data item — source — why it reduces spoilage…" />
          <Reveal>
            <ol className="list-decimal space-y-2 pl-5">
              <li><strong>ThermalRiskScore and in-transit temperature.</strong> IoT sensors in the vans. Scores of 6.5–8.8 line up with Spoiled = 1, so a cooling alert can fire before a vaccine is lost.</li>
              <li><strong>Drug category and hub ID.</strong> Dispatch and hub master records. Spoilage by drug and hub shows that vaccines and biologics at certain hubs need better cold packs.</li>
              <li><strong>Ambient weather and traffic, not only in Table 1.</strong> External APIs joined on date and region. Summer heat and highway delays raise the thermal load and are a different fix from a fleet fault.</li>
              <li><strong>Spoilage reason code, missing from Table 1.</strong> Hospital dock inspection. A 0/1 flag hides compressor failure, an open door, or a packaging breach.</li>
            </ol>
          </Reveal>
        </Part>
        <Part id="med-q1b" label="(b) Five SMART stages" marks="8">
          <Prompt>Apply Strategy, Measure, Analyse, Report, and Transform to MedChain’s spoilage project.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Strategy: cut spoilage (say by 25%) and still hit hospital delivery times. Name dispatch, maintenance, and hub managers.",
                "Measure: thermal score, drug, hub, fleet, dock reason, weather and traffic. Validate sensor gaps and the 0–10 bound.",
                "Analyse: logistic regression for spoilage probability, and K-means to split low- and high-risk shipments.",
                "Report: spoiled kilograms and rates by hub, region, and drug, plus precision and recall against an operational threshold.",
                "Transform: driver alert when the score crosses the limit, maintenance on the worst reefers, and a model that keeps retraining.",
              ]}
            />
          </Hint>
          <Notes storageKey="med-q1b" placeholder="Strategy: …" />
          <Reveal>
            <ol className="list-decimal space-y-2 pl-5">
              <li><strong>Strategy.</strong> Cut cold-chain spoilage by about 25% and keep deliveries on time. Dispatch, fleet maintenance, and hub managers share one spoilage KPI.</li>
              <li><strong>Measure.</strong> Collect thermal score, drug, hub, fleet, dock reasons, and weather or traffic. Drop junk fields and check missing sensors and legal ranges.</li>
              <li><strong>Analyse.</strong> Logistic regression predicts spoilage from the thermal score and drug or fleet. K-means splits shipments into low- and high-risk bands.</li>
              <li><strong>Report.</strong> Dashboards of spoiled weight and spoilage rate by hub, region, and drug, and a check of precision and recall.</li>
              <li><strong>Transform.</strong> Alert the driver when the score is unsafe, service high-risk reefers, and retrain on new trips.</li>
            </ol>
          </Reveal>
        </Part>
        <Part id="med-q1c" label="(c) Ontology" marks="5">
          <Prompt>Define two ontology classes and one named relationship. Explain the value when systems do not share a schema.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Classes are the two nouns you would say out loud: ColdChainShipment and DistributionHub.",
                "Relationship verb: dispatchedFrom.",
                "Value: the ERP stores H01, the sensor gateway stores a GPS point, and the hospital portal stores “Central Hub”. One relationship gives them a shared meaning so queries do not depend on matching strings by hand.",
              ]}
            />
          </Hint>
          <Notes storageKey="med-q1c" placeholder="Class 1, class 2, relationship, integration value…" />
          <Reveal>
            <p><strong>Class 1:</strong> ColdChainShipment. <strong>Class 2:</strong> DistributionHub. <strong>Relationship:</strong> dispatchedFrom.</p>
            <p className="mt-2">Dispatch stores hub codes, IoT stores coordinates, and the hospital portal stores “Central Hub”. Mapping those records onto the same classes and dispatchedFrom removes the schema mismatch and lets you query across systems.</p>
          </Reveal>
        </Part>
      </Section>

      <Section id="med-q2" kicker="Question 2" title="Data modelling" marks="25">
        <Part id="med-q2a" label="(a) UNF through 3NF" marks="14">
          <Prompt>Normalise Table 1 from UNF through 1NF, 2NF, and 3NF. Mark primary keys with * and foreign keys with #. Business rules: Each shipment leaves from one hub and uses one fleet unit. Each hub belongs to one region. A shipment can carry several drugs, but each drug code appears at most once within a shipment. A drug code identifies one drug category. A fleet ID identifies one fleet type. Shipment IDs are unique across the system.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Main event is ShipmentID. Repeating child is DrugCode. Bridge measures are weight, thermal risk, and spoiled.",
                "UNF: shipment attributes, then a brace group for the drug lines.",
                "1NF: flatten the group. Key is (*ShipmentID, *DrugCode), because a drug appears at most once in a shipment.",
                "Several drugs per shipment is why the drug lines repeat. Shipment IDs being unique is why ShipmentID alone keys the parent.",
                "2NF: DrugCategory depends only on DrugCode. Shipment columns depend only on ShipmentID. Leave the three measures on SHIPMENT_BATCH.",
                "3NF: HubName and RegionID depend on HubID; RegionName depends on RegionID; FleetType depends on FleetID. Extract REGION, HUB, and FLEET.",
              ]}
            />
          </Hint>
          <Notes storageKey="med-q2a" placeholder="UNF, 1NF, 2NF, 3NF…" />
          <Reveal>
            <Mono>
              {`UNF  SHIPMENT_UNF(*ShipmentID, DispatchDate, HubID, HubName,
         RegionID, RegionName, FleetID, FleetType,
         { DrugCode, DrugCategory, BatchWeight_kg,
           ThermalRiskScore, Spoiled })

1NF  SHIPMENT_DRUG_1NF(*ShipmentID, *DrugCode, DispatchDate,
         HubID, HubName, RegionID, RegionName, FleetID, FleetType,
         DrugCategory, BatchWeight_kg, ThermalRiskScore, Spoiled)

2NF  SHIPMENT(*ShipmentID, DispatchDate, HubID, HubName,
         RegionID, RegionName, FleetID, FleetType)
     DRUG(*DrugCode, DrugCategory)
     SHIPMENT_BATCH(*#ShipmentID, *#DrugCode,
         BatchWeight_kg, ThermalRiskScore, Spoiled)

3NF  REGION(*RegionID, RegionName)
     HUB(*HubID, HubName, #RegionID)
     FLEET(*FleetID, FleetType)
     SHIPMENT(*ShipmentID, DispatchDate, #HubID, #FleetID)
     DRUG(*DrugCode, DrugCategory)
     SHIPMENT_BATCH(*#ShipmentID, *#DrugCode,
         BatchWeight_kg, ThermalRiskScore, Spoiled)`}
            </Mono>
          </Reveal>
        </Part>
        <Part id="med-q2b" label="(b) One partial and one transitive dependency" marks="6">
          <Prompt>Explain one partial dependency removed from 1NF to 2NF, and one transitive dependency removed from 2NF to 3NF.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Partial: name an attribute that hangs off only half of (*ShipmentID, *DrugCode). DrugCategory → depends only on DrugCode.",
                "Transitive: name a non-key that determines another non-key inside SHIPMENT. HubID → HubName and RegionID, and RegionID → RegionName. FleetID → FleetType is the same pattern.",
              ]}
            />
          </Hint>
          <Notes storageKey="med-q2b" placeholder="Partial: … Transitive: …" />
          <Reveal>
            <p><strong>Partial.</strong> In 1NF, DrugCategory depends only on DrugCode, not on the whole key (ShipmentID, DrugCode). Moving it into DRUG removes the repeated category and the update anomaly.</p>
            <p className="mt-2"><strong>Transitive.</strong> In SHIPMENT, HubName and RegionID depend on HubID, and RegionName depends on RegionID, not directly on ShipmentID. REGION, HUB, and FLEET (FleetType depends on FleetID) remove those chains.</p>
          </Reveal>
        </Part>
        <Part id="med-q2c" label="(c) ERD" marks="5">
          <Prompt>Sketch the ERD for the 3NF schema: entities, keys, and cardinalities.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Six boxes: REGION, HUB, FLEET, SHIPMENT, DRUG, SHIPMENT_BATCH.",
                "The * side of each foreign key is 1. The # side is 0..*, except a shipment has at least one batch, so SHIPMENT to SHIPMENT_BATCH is 1 to 1..*.",
                "Connect parent to child and label the cardinality.",
              ]}
            />
          </Hint>
          <DiagramBoard
            variant="erd"
            storageKey="med-erd"
            title="ERD drawing"
            help="Drag a box to move it. Tap a box to type its keys. Link from the 1 side to the many side."
            edgeDefault="1 — 0..*"
            presets={["REGION", "HUB", "FLEET", "SHIPMENT", "DRUG", "SHIPMENT_BATCH"]}
            model={{
              boxes: [
                { title: "REGION", body: "*RegionID\nRegionName", x: 24, y: 24 },
                { title: "HUB", body: "*HubID\nHubName\n#RegionID", x: 280, y: 24 },
                { title: "FLEET", body: "*FleetID\nFleetType", x: 24, y: 190 },
                { title: "SHIPMENT", body: "*ShipmentID\nDispatchDate\n#HubID\n#FleetID", x: 300, y: 180 },
                { title: "DRUG", body: "*DrugCode\nDrugCategory", x: 24, y: 370 },
                { title: "SHIPMENT_BATCH", body: "*#ShipmentID\n*#DrugCode\nBatchWeight_kg\nThermalRiskScore\nSpoiled", x: 300, y: 360 },
              ],
              edges: [
                { from: 0, to: 1, label: "contains 1–0..*" },
                { from: 1, to: 3, label: "dispatches 1–0..*" },
                { from: 2, to: 3, label: "operates 1–0..*" },
                { from: 3, to: 5, label: "carries 1–1..*" },
                { from: 4, to: 5, label: "appears in 1–0..*" },
              ],
            }}
          />
          <Notes storageKey="med-q2c" placeholder="Optional written cardinalities." />
          <Reveal>
            <ul className="space-y-1">
              <li>REGION contains HUB — 1 to 0..* — #RegionID</li>
              <li>HUB dispatches SHIPMENT — 1 to 0..* — #HubID</li>
              <li>FLEET operates SHIPMENT — 1 to 0..* — #FleetID</li>
              <li>SHIPMENT carries SHIPMENT_BATCH — 1 to 1..* — *#ShipmentID</li>
              <li>DRUG appears in SHIPMENT_BATCH — 1 to 0..* — *#DrugCode</li>
            </ul>
          </Reveal>
        </Part>
      </Section>

      <Section id="med-q3" kicker="Question 3" title="Pipeline and data warehouse" marks="25">
        <Part id="med-q3a" label="(a) Analytics pipeline" marks="15">
          <Prompt>Design Ingest → Store → Compute → Use, plus orchestration. Name one tool per stage and justify it for cold-chain IoT data.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Open the full-page board. The only stages are Capture, Ingest, Store, Compute, and Use.",
                "Tap a stage and type the tool. Link the tools in the order the data moves. The nouns change (thermal readings, spoiled kilograms); the stages do not.",
                "Kafka ingests a continuous sensor stream without dropping messages.",
                "MinIO + Iceberg stores raw streams and curated tables, with schema evolution when a sensor firmware changes.",
                "Spark joins dispatch to weather and trains the spoilage model.",
                "Superset slices spoiled weight by hub, region, and drug. Airflow runs the schedule and the quality checks.",
              ]}
            />
          </Hint>
          <DiagramBoard
            variant="pipeline"
            storageKey="med-pipe2"
            title="Pipeline drawing"
            help="Tap a stage and type the tool. Drag boxes to arrange them. Link tools in the order data moves. X returns to the question."
            model={{
              boxes: [
                { title: "Capture", body: "", x: 12, y: 24, role: "stage" },
                { title: "IoT sensors", body: "Thermal and dock events", x: 180, y: 24, role: "tool", stage: "Capture" },
                { title: "Ingest", body: "", x: 12, y: 140, role: "stage" },
                { title: "Kafka", body: "Fault-tolerant stream", x: 180, y: 140, role: "tool", stage: "Ingest" },
                { title: "Store", body: "", x: 12, y: 256, role: "stage" },
                { title: "MinIO + Iceberg", body: "Raw stream and tables", x: 180, y: 256, role: "tool", stage: "Store" },
                { title: "Compute", body: "", x: 12, y: 372, role: "stage" },
                { title: "Spark", body: "Join weather, train model", x: 180, y: 372, role: "tool", stage: "Compute" },
                { title: "Use", body: "", x: 12, y: 488, role: "stage" },
                { title: "Superset", body: "Spoiled kg by hub", x: 180, y: 488, role: "tool", stage: "Use" },
              ],
              edges: [
                { from: 1, to: 3, label: "events" },
                { from: 3, to: 5, label: "land" },
                { from: 5, to: 7, label: "read" },
                { from: 7, to: 9, label: "serve" },
              ],
            }}
          />
          <Notes storageKey="med-q3a" placeholder="Stage, tool, reason…" />
          <Reveal>
            <ul className="space-y-2">
              <li><strong>Ingest — Kafka.</strong> Fault-tolerant stream of thermal readings, dispatch events, and dock logs from every hub.</li>
              <li><strong>Store — MinIO + Iceberg.</strong> Cheap raw storage plus ACID tables, schema change, and time travel on the curated cold-chain tables.</li>
              <li><strong>Compute — Spark.</strong> Cleans sensor spikes, joins weather and traffic, builds spoilage KPIs, and fits the model.</li>
              <li><strong>Use — Superset.</strong> Dashboards and threshold alerts of spoiled weight and risk by hub, region, and drug.</li>
              <li><strong>Orchestration — Airflow.</strong> Schedules the pipeline and the quality gates.</li>
            </ul>
          </Reveal>
        </Part>
        <Part id="med-q3b" label="(b) Star schema" marks="6">
          <Prompt>Analyse total spoiled batch weight (kg) by drug category and distribution hub. Give the fact grain, the additive measure, and two dimensions.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Grain: one row per drug batch on a shipment (ShipmentID + DrugCode).",
                "Additive measure: SpoiledWeight_kg = BatchWeight_kg × Spoiled. Sum it. A 0/1 flag alone is a count, not kilograms.",
                "Dimensions are the “by” nouns: Dim_Drug (with category) and Dim_Hub (with region, so you can roll up).",
              ]}
            />
          </Hint>
          <Notes storageKey="med-q3b" placeholder="Fact and grain, measure, two dimensions…" />
          <Reveal>
            <p><strong>Fact_ColdChainBatch</strong> — one row per drug batch on a shipment. Foreign keys such as hub, drug, date, and fleet.</p>
            <p className="mt-2"><strong>Measures:</strong> BatchWeight_kg, SpoiledFlag, and SpoiledWeight_kg = BatchWeight_kg × SpoiledFlag.</p>
            <p className="mt-2"><strong>Dim_Drug:</strong> DrugCode, DrugCategory. <strong>Dim_Hub:</strong> HubID, HubName, RegionID, RegionName.</p>
          </Reveal>
        </Part>
        <Part id="med-q3c" label="(c) Quality and protection" marks="4">
          <Prompt>Recommend one data-quality check and one data-protection measure, and why each is necessary.</Prompt>
          <Hint>
            <Bullet
              items={[
                "Quality: ThermalRiskScore in 0.0–10.0, weight greater than 0, Spoiled in {0, 1}, and real hub and drug keys. A spiked sensor would invent spoilage.",
                "Protection: TLS and AES-256, plus roles so only inspectors can write Spoiled. The flag is a regulatory record.",
              ]}
            />
          </Hint>
          <Notes storageKey="med-q3c" placeholder="Check and why. Protection and why." />
          <Reveal>
            <p><strong>Quality.</strong> Before load, enforce the score range, positive weight, a binary spoilage flag, and valid hub and drug keys. Sensor spikes and typos would otherwise move the KPI.</p>
            <p className="mt-2"><strong>Protection.</strong> Encrypt in transit and at rest, and restrict writes on Spoiled to inspectors. Analysts stay read-only. That protects a regulated spoilage record from tampering.</p>
          </Reveal>
        </Part>
      </Section>


      <Section id="med-q4" kicker="Question 4" title="Machine learning calculations" marks="25">
        <MedCalculations />
      </Section>
    </div>
  );
}
