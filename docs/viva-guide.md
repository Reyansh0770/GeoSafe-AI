# GeoSafe AI — Academic Presentation, Defense & Viva Guide

**Project:** GeoSafe AI (PS ID: SIH26191)  
**Topic:** Intelligent Identification of Hazard-Based Red Zones, Carrying Capacity Assessment, and Immediate Relocation Needs for Vulnerable Habitations  
**Ministry / Organisation:** Ministry of Home Affairs  
**Team / Group:** G4  

---

## 1. Project Foundations & Concept Clarity

### 1.1 What problem does GeoSafe AI solve?
In mountainous and disaster-prone regions like Uttarakhand, vulnerable habitations are situated directly on unstable slopes and landslide scarps. Historically, these communities are relocated only **after a disaster has already destroyed them**. Furthermore, emergency evacuation frequently dumps people into the nearest open ground, overwhelming local drinking water and sanitation facilities. GeoSafe AI solves this by:
1. Identifying high-hazard terrain red zones **proactively** using supervised machine learning.
2. Estimating the **multi-resource carrying capacity** (space, water, sanitation) of candidate safe zones.
3. Proposing a **capacity-respecting, mathematically optimal relocation plan** that guarantees zero site saturation while minimizing travel distance.

### 1.2 Difference Between Susceptibility, Exposure, and Risk
* **Hazard Susceptibility:** The inherent likelihood of a natural process occurring based on terrain physics (e.g., steep slope, high rainfall, weak rock). It exists regardless of whether humans live there.
* **Exposure:** The human population, buildings, and infrastructure located within those susceptible areas.
* **Disaster Risk:** The combination of hazard susceptibility, population exposure, and societal vulnerability:
  $$\text{Risk} = \text{Hazard} \times \text{Exposure} \times \text{Vulnerability}$$

*Important Design Principle:* GeoSafe AI strictly excludes population from the terrain classifier to prevent data leakage. Susceptibility is an environmental property; exposure is a demographic layer overlaid afterward.

### 1.3 What makes this a genuine AI project?
GeoSafe AI is not a static rules engine or visual mockup. It integrates two distinct computational disciplines:
1. **Machine Learning (Predictive AI):** A Random Forest ensemble trained on physical geomorphological features to generalize and classify terrain cells into High (Red), Moderate (Orange), and Low (Green) hazard classes.
2. **Mathematical Operations Research (Prescriptive Optimization):** A constrained linear program solving maximum-flow minimum-cost relocation across candidate sites subject to physical capacity upper bounds.

---

## 2. Machine Learning Deep-Dive

### 2.1 Why Random Forest?
- **Non-linear physical interactions:** The relationship between slope angle, pore-water pressure from rainfall, and toe-cutting by roads is non-linear and threshold-governed. Random Forest models these step-wise thresholds effectively.
- **Robust to multicollinearity:** Terrain ruggedness and slope are correlated; Random Forest's feature subsampling prevents single-feature dominance.
- **Class imbalance handling:** Himalayan terrain has uneven hazard class distributions; balanced class weighting ensures high recall on rare, critical red zones.
- **Explainability:** Enables Gini feature importance extraction and threshold-based decision paths.

### 2.2 Why is Spatial Cross-Validation Critical?
Standard random row splitting randomly assigns adjacent 500m cells to train and test sets. Because neighboring cells share identical geological formations and rainfall (spatial autocorrelation), the model "memorizes" spatial coordinates, producing fabricated 99% accuracies that fail completely in real life. GeoSafe AI groups cells into **spatial blocks** and evaluates the model strictly on held-out geographic regions (`BLOCK_CENTRAL_VALLEY`).

### 2.3 How is F1 Score Calculated?
- **Precision ($P$):** Out of all cells predicted as High hazard, how many actually are?
  $$P = \frac{TP}{TP + FP}$$
- **Recall ($R$):** Out of all actual High hazard cells, how many did the model catch?
  $$R = \frac{TP}{TP + FN}$$
- **Red-Zone F1 Score:** Harmonic mean of precision and recall for the High class:
  $$F_1 = 2 \cdot \frac{P \cdot R}{P + R}$$
GeoSafe AI achieves a Red-Zone F1 of **0.9091** (Recall: 92.31%, Precision: 89.55%), guaranteeing critical hazard cells are not missed.

---

## 3. Carrying Capacity & Mathematical Optimization

### 3.1 Why does distance-only relocation fail?
The baseline distance-only algorithm assigns each settlement to its nearest eligible safe site. In our Dehradun study, this caused multiple settlements to pile into the single nearest facility, generating **400+ excess persons beyond available capacity** and triggering severe site overloading.

### 3.2 How is Carrying Capacity Calculated?
Using the **Sphere Humanitarian Standard**:
- Space: $25\text{ m}^2/\text{person}$
- Water: $70\text{ Litres/capita/day}$
- Sanitation: Packaged sewage treatment capacity
$$\text{Total Usable Capacity} = \min(\text{Space}, \text{Water}, \text{Sanitation})$$
$$\text{Available Net Capacity} = \max(0, \text{Total Usable} - \text{Existing Occupancy})$$

### 3.3 How Does the Linear Programming Formulation Work?
We use a Big-M objective scalarization:
$$\min \sum_{i,j} (-10,000 + d_{ij}) x_{ij}$$
subject to $\sum_j x_{ij} \le \text{Demand}_i$ and $\sum_i x_{ij} \le \text{Capacity}_j$.
Because accommodating one more person earns $10,000 - d_{ij} \ge 9,850$, the solver strictly prioritizes accommodating every possible person before minimizing travel distance.

---

## 4. 30 Probable Viva / Judge Questions & Answers

1. **Q: What is the official problem statement ID and title?**  
   *A:* Smart India Hackathon 2026, PS ID: SIH26191, "Intelligent Identification of Hazard-Based Red Zones, Carrying Capacity Assessment, and Immediate Relocation Needs for Vulnerable Habitations", Ministry of Home Affairs.

2. **Q: Why did you pick Dehradun, Uttarakhand as the pilot district?**  
   *A:* Dehradun has documented landslide hazard corridors (Mussoorie, Chakrata, Kalsi) with steep slopes and high monsoon rainfall, contrasting sharply with safe, accessible valley plains (Doiwala, Herbertpur, Rishikesh).

3. **Q: What is the resolution of your terrain cells?**  
   *A:* Approximately 500 m × 500 m grid cells (381 cells covering the 3,088 km² district extent).

4. **Q: Did you include population in your hazard model?**  
   *A:* No! Hazard susceptibility is a physical terrain property. Including population causes data leakage where urban areas look falsely susceptible just because people live there.

5. **Q: What algorithms are implemented?**  
   *A:* Primary ML: Random Forest Classifier. Comparison ML: Decision Tree. Relocation Optimization: Constrained Linear Programming (SciPy HiGHS). Relocation Baseline: Distance-only nearest-safe-zone assignment.

6. **Q: What is your Red-Zone F1 score?**  
   *A:* 0.9091 (with 92.31% recall on the holdout spatial block).

7. **Q: What is the difference between Macro F1 and Weighted F1?**  
   *A:* Macro F1 gives equal weight to all classes (High, Moderate, Low), highlighting performance on minority hazard classes. Weighted F1 weights classes by their frequency.

8. **Q: Why does Decision Tree perform worse than Random Forest?**  
   *A:* Decision Tree has higher variance and overfits local slope ravines, achieving only 0.8811 Red-Zone F1 compared to Random Forest's 0.9091.

9. **Q: What is the most important feature in your model?**  
   *A:* Terrain slope angle (Gini importance ~39.6%), followed by elevation (18.8%) and terrain ruggedness (15.9%).

10. **Q: How do you prevent spatial autocorrelation leakage?**  
    *A:* By using Spatial Block Holdout validation, holding out the complete `BLOCK_CENTRAL_VALLEY` geographic cluster during testing.

11. **Q: What are the three hazard classification categories?**  
    *A:* Red (High susceptibility), Orange (Moderate susceptibility), Green (Low susceptibility).

12. **Q: Does Green mean guaranteed safety?**  
    *A:* No. Low susceptibility denotes lower relative failure probability under normal rainfall norms; it is not an absolute civil guarantee of zero risk.

13. **Q: What datasets did you source?**  
    *A:* geoBoundaries/OSM boundary, NASA SRTM 30m DEM, GSI Bhusanket/ISRO Landslide Atlas, CHIRPS monsoon rainfall, WorldPop demographics, and ESA WorldCover 10m land cover.

14. **Q: How is human carrying capacity calculated?**  
    *A:* As the bottleneck minimum among space, potable water, and sanitation capacities, minus existing site occupancy.

15. **Q: What humanitarian standards did you use for planning norms?**  
    *A:* The Sphere Project standards: 25 m² shelter space per person and 70 Litres per capita per day potable water supply.

16. **Q: What is the baseline relocation algorithm?**  
    *A:* A distance-only nearest-safe-zone assignment that connects each settlement to the closest site without checking capacity constraints.

17. **Q: What was the main failure of the baseline algorithm?**  
    *A:* It created 400+ excess capacity violations, overloading candidate sites and causing assignment feasibility to be FALSE.

18. **Q: How does the optimization eliminate capacity violations?**  
    *A:* By imposing strict $\sum_i x_{ij} \le C_j$ constraints in the linear program, resulting in 0 violations and 100% feasibility.

19. **Q: What happens if total demand exceeds total available capacity?**  
    *A:* The solver accommodates people up to the capacity limit and transparently reports the remaining unassigned population.

20. **Q: What solver is used for the optimization?**  
    *A:* SciPy's HiGHS interior point/simplex solver (`scipy.optimize.linprog(method='highs')`).

21. **Q: Can settlements be split between multiple safe sites?**  
    *A:* Yes, mathematical continuous relaxation allows split allocations when a single site cannot absorb an entire settlement.

22. **Q: What distance metric is used between settlements and safe sites?**  
    *A:* Great-circle geodesic distance using the Haversine formula on WGS84 coordinates.

23. **Q: What is the purpose of the Scenario Simulator?**  
    *A:* It allows civil defence planners to test demographic surges (0.5x–2.5x), adjust humanitarian norms, and simulate site closures (e.g. due to flooding).

24. **Q: Does the Scenario Simulator modify the original dataset?**  
    *A:* No, it operates on in-memory clones without touching persisted data.

25. **Q: How does the frontend communicate with the backend?**  
    *A:* Through asynchronous REST API calls using JSON contracts and Pydantic schema validation.

26. **Q: Why did you choose React Leaflet instead of Google Maps?**  
    *A:* Leaflet with OpenStreetMap / CartoDB is open-source, requires no paid API keys, supports custom GeoJSON overlays, and respects user privacy.

27. **Q: How is the application deployed?**  
    *A:* Frontend on Vercel as a Vite SPA; Backend on Render as a Python Uvicorn service.

28. **Q: What are the primary assumptions of this model?**  
    *A:* Geodesic distances approximate road routes; historical rainfall patterns reflect future triggers; and candidate sites have documented municipal utilities.

29. **Q: How would you extend this project for Smart India Hackathon finals?**  
    *A:* Incorporate live weather radar from IMD (India Meteorological Department), integrate OpenStreetMap road graph routing for transit times, and add flood inundation modeling.

30. **Q: Is this an emergency evacuation order system?**  
    *A:* No, it is an academic decision-support prototype clearly labeled with assumptions and uncertainties.

---

## 5. Suggested 3–5 Minute Demonstration Sequence

1. **Minute 1: Problem & Overview Dashboard (`/`)**
   - Show the Dehradun district overview, the 381 classified cells, and the 8,467 vulnerable population count.
   - Point out the active "Demo Mode (Physically Grounded)" badge.

2. **Minute 2: Hazard Analysis & Explainable AI (`/hazard`)**
   - Click on a red zone polygon (e.g., `DDN-Z042` along the Mussoorie ridge).
   - Show the XAI breakdown: slope angle (38°), rainfall (2,200 mm), and road proximity.

3. **Minute 3: Carrying Capacity & Safe Zones (`/safezones`)**
   - Show the candidate safe zones in Doiwala, Herbertpur, and Rishikesh.
   - Explain the bottleneck principle: why 50,000 m² of land is limited by water supply.

4. **Minute 4: Relocation Planner (`/relocation`)**
   - Switch to "Distance Baseline" &rarr; Show that it causes **400+ capacity violations** (Feasibility: VIOLATED).
   - Switch to "Capacity-Optimized" &rarr; Show that violations drop to **0** and feasibility is **100% FEASIBLE**.
   - Click an assignment row to highlight the relocation vector on the map.

5. **Minute 5: AI Performance & Simulator (`/ai-performance` & `/simulator`)**
   - Show the genuine Red-Zone F1 score of **0.9091** and the confusion matrix.
   - Adjust the demand multiplier slider to 1.5x in the simulator and re-solve in real time.
