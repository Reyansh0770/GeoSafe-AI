# GeoSafe AI — Scientific & Mathematical Methodology

## 1. Geospatial Preprocessing & Feature Extraction

### 1.1 District Partitioning
The administrative boundary of Dehradun District, Uttarakhand (3,088 km²) is discretized into regular cells of approximately 500 m × 500 m (`0.035°` spatial step in geographic coordinates). Centroids falling outside the polygon boundary are clipped.

### 1.2 Feature Engineering
For each cell $k$, the following physical terrain and hydrometeorological features are derived:

1. **Elevation ($h_k$)**: Sourced from SRTM 30m Digital Elevation Model (ranges from 420 m in Doon Valley to 2,750 m in Lesser Himalayas).
2. **Slope ($\theta_k$)**: Derived from DEM gradients using finite difference approximations:
   $$\theta = \arctan\left(\sqrt{\left(\frac{\partial h}{\partial x}\right)^2 + \left(\frac{\partial h}{\partial y}\right)^2}\right)$$
   Slopes exceeding $25^\circ$ indicate critical geomechanical failure potential along Himalayan thrust faults.
3. **Terrain Ruggedness Index ($TRI_k$)**: Mean elevation difference between the central cell and neighboring terrain.
4. **Rainfall ($P_k$)**: Cumulative historical monsoon rainfall (CHIRPS), capturing orographic enhancement along the Mussoorie-Rishikesh mountain front (1,400 mm – 2,500 mm).
5. **Distance to Road Network ($D_{\text{road}}$)**: Computed from OpenStreetMap road alignments to capture toe-cutting slope destabilization caused by highway excavation.
6. **Distance to River / Stream ($D_{\text{river}}$)**: Distance to perennial drainage lines to account for bank toe erosion and saturation.
7. **Land Cover ($LC_k$)**: Dominant class from ESA WorldCover 10m (Forest/Tree Cover, Built-up Urban, Cropland, Sparse/Bare Rock, Water Body).

*Note:* In accordance with scientific disaster management principles, **population exposure is strictly excluded from terrain hazard classification** to prevent feature leakage. Terrain physical susceptibility is an inherent property of the slope and geology, regardless of human occupancy.

---

## 2. Machine Learning Hazard Classification

### 2.1 Spatial Cross-Validation (Eliminating Autocorrelation Leakage)
In geospatial modeling, standard random k-fold cross-validation results in overly optimistic performance estimates because neighboring cells share almost identical geomorphology. GeoSafe AI implements **Spatial Block Holdout Validation**:
- The district is partitioned into geographic clusters (`BLOCK_NORTH`, `BLOCK_NORTHEAST`, `BLOCK_SOUTH`, `BLOCK_SOUTHEAST`, `BLOCK_CENTRAL_VALLEY`).
- The held-out geographic block (`BLOCK_CENTRAL_VALLEY`) is reserved strictly for out-of-region evaluation.

### 2.2 Model Architecture
1. **Primary Model**: Random Forest Classifier (120 trees, max depth 9, balanced class weighting to handle minority classes).
2. **Comparison Baseline**: Decision Tree Classifier (max depth 5, balanced weighting).

### 2.3 Evaluation Formulation
- **Macro F1 Score**:
  $$\text{Macro } F_1 = \frac{1}{K} \sum_{c=1}^K F_{1, c} = \frac{1}{K} \sum_{c=1}^K \frac{2 \cdot P_c \cdot R_c}{P_c + R_c}$$
- **Red-Zone F1 Score**: Binary F1 score calculated specifically on the high-susceptibility hazard class ($c = \text{High}$).

---

## 3. Multi-Resource Carrying Capacity Assessment

The carrying capacity of any candidate relocation site $j$ is calculated across multiple physical infrastructure dimensions based on humanitarian standards (Sphere Project & NDMA India guidelines):

1. **Shelter Space Capacity ($C_{\text{space}}$)**:
   $$C_{\text{space}}(j) = \left\lfloor \frac{\text{Land Area}(j)}{S_{\text{norm}}} \right\rfloor$$
   where $S_{\text{norm}} = 25\text{ m}^2/\text{person}$ (shelter, circulation, and open assembly).

2. **Potable Water Supply Capacity ($C_{\text{water}}$)**:
   $$C_{\text{water}}(j) = \left\lfloor \frac{\text{Daily Safe Water Yield}(j)}{W_{\text{norm}}} \right\rfloor$$
   where $W_{\text{norm}} = 70\text{ Litres/capita/day}$ (drinking, sanitation, and hygiene).

3. **Sanitation Facility Capacity ($C_{\text{sanitation}}$)**:
   Documented treatment and packaged latrine capacity in persons.

4. **Bottleneck Usable & Available Capacity**:
   $$C_{\text{usable}}(j) = \min\Big( C_{\text{space}}(j),\, C_{\text{water}}(j),\, C_{\text{sanitation}}(j) \Big)$$
   $$C_{\text{available}}(j) = \max\Big( 0,\, C_{\text{usable}}(j) - \text{Existing Occupancy}(j) \Big)$$

---

## 4. Relocation Optimization Formulation

### 4.1 Decision Variables
Let $x_{ij} \ge 0$ denote the number of displaced persons relocated from vulnerable mountain settlement $i \in \{1,\dots,N\}$ to candidate valley safe site $j \in \{1,\dots,M\}$.

### 4.2 Multi-Objective Big-M Linear Program
$$\min_{x} \sum_{i=1}^N \sum_{j=1}^M \Big( -M_{\text{big}} + d_{ij} \Big) \cdot x_{ij}$$
subject to:
1. **Demand Upper Bound**:
   $$\sum_{j=1}^M x_{ij} \le D_i \quad \forall i \in \{1,\dots,N\}$$
2. **Carrying Capacity Upper Bound**:
   $$\sum_{i=1}^N x_{ij} \le C_{\text{available}}(j) \quad \forall j \in \{1,\dots,M\}$$
3. **Accessibility Threshold**:
   $$x_{ij} = 0 \quad \text{if } d_{ij} > D_{\max}$$
4. **Non-negativity**:
   $$x_{ij} \ge 0$$

Where $d_{ij}$ is the Haversine great-circle distance between settlement $i$ and site $j$, and $M_{\text{big}} = 10,000$. Because $M_{\text{big}} \gg d_{ij}$, accommodating one additional person yields an objective improvement of at least $10,000 - 150 = 9,850$, mathematically dominating any distance penalty. Consequently:
- **Stage 1 (Implicit)**: Maximize $\sum_{i,j} x_{ij}$ (total population accommodated within capacity).
- **Stage 2 (Implicit)**: Minimize $\sum_{i,j} d_{ij} x_{ij}$ (total relocation travel distance).

The formulation is solved to exact optimality using SciPy's HiGHS solver in milliseconds.
