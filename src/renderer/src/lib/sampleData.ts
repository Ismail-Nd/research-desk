import type { DiscoverPaper, Researcher } from '../types'

// Bundled sample data so Discover works fully offline, before/without cloud setup.
export const sampleResearchers: Researcher[] = [
  { id: 'r1', name: 'Dr. Amara Okoye', affiliation: 'University of Lagos', followers: 4820, papers: 37 },
  { id: 'r2', name: 'Prof. Liang Wei', affiliation: 'Tsinghua University', followers: 9120, papers: 88 },
  { id: 'r3', name: 'Dr. Sofia Marchetti', affiliation: 'ETH Zurich', followers: 3110, papers: 24 },
  { id: 'r4', name: 'Dr. James Carter', affiliation: 'MIT', followers: 15230, papers: 142 },
  { id: 'r5', name: 'Dr. Nadia Hassan', affiliation: 'Cairo University', followers: 2540, papers: 19 },
  { id: 'r6', name: 'Prof. Elena Petrova', affiliation: 'Lomonosov MSU', followers: 6740, papers: 65 }
]

export const samplePapers: DiscoverPaper[] = [
  {
    id: 'p1',
    title: 'Attention Routing in Sparse Mixture-of-Experts Transformers',
    abstract:
      'We propose a routing mechanism that reduces compute by 40% while preserving accuracy on long-context language tasks.',
    authors: ['Carter, J.', 'Wei, L.'],
    researcherId: 'r4',
    year: 2024,
    venue: 'NeurIPS',
    views: 48210,
    citations: 312,
    tags: ['machine learning', 'transformers', 'efficiency']
  },
  {
    id: 'p2',
    title: 'Groundwater Recharge Modeling Under Climate Stress in the Sahel',
    abstract:
      'A coupled hydrological model estimating aquifer recharge across West Africa under multiple warming scenarios.',
    authors: ['Okoye, A.', 'Hassan, N.'],
    researcherId: 'r1',
    year: 2023,
    venue: 'Journal of Hydrology',
    views: 12940,
    citations: 87,
    tags: ['climate', 'hydrology', 'africa']
  },
  {
    id: 'p3',
    title: 'A Topological Framework for Robust Graph Neural Networks',
    abstract:
      'Persistent homology features improve GNN robustness to adversarial edge perturbations on citation networks.',
    authors: ['Marchetti, S.'],
    researcherId: 'r3',
    year: 2024,
    venue: 'ICML',
    views: 21330,
    citations: 154,
    tags: ['graph neural networks', 'topology']
  },
  {
    id: 'p4',
    title: 'Quantum Error Mitigation with Learned Noise Profiles',
    abstract:
      'We learn device-specific noise models to mitigate errors on NISQ hardware without full error correction.',
    authors: ['Wei, L.', 'Petrova, E.'],
    researcherId: 'r2',
    year: 2025,
    venue: 'Nature Physics',
    views: 33870,
    citations: 201,
    tags: ['quantum computing', 'error correction']
  },
  {
    id: 'p5',
    title: 'Low-Cost CRISPR Diagnostics for Field Deployment',
    abstract:
      'A paper-based CRISPR assay detecting viral RNA in under 30 minutes for under one dollar per test.',
    authors: ['Hassan, N.', 'Okoye, A.'],
    researcherId: 'r5',
    year: 2023,
    venue: 'Science Translational Medicine',
    views: 29110,
    citations: 176,
    tags: ['biotech', 'diagnostics', 'global health']
  },
  {
    id: 'p6',
    title: 'Self-Supervised Pretraining for Seismic Event Detection',
    abstract:
      'Contrastive pretraining on unlabeled waveforms yields state-of-the-art earthquake early-warning performance.',
    authors: ['Petrova, E.', 'Carter, J.'],
    researcherId: 'r6',
    year: 2025,
    venue: 'Geophysical Research Letters',
    views: 9870,
    citations: 41,
    tags: ['geophysics', 'self-supervised learning']
  },
  {
    id: 'p7',
    title: 'Federated Learning with Differential Privacy on Mobile Devices',
    abstract:
      'A communication-efficient federated protocol achieving strong privacy guarantees on heterogeneous phones.',
    authors: ['Carter, J.', 'Marchetti, S.'],
    researcherId: 'r4',
    year: 2022,
    venue: 'ACM CCS',
    views: 40120,
    citations: 268,
    tags: ['privacy', 'federated learning']
  },
  {
    id: 'p8',
    title: 'Reinforcement Learning for Sustainable Crop Irrigation',
    abstract:
      'An RL controller cuts water use by 28% across simulated and field trials in semi-arid farmland.',
    authors: ['Okoye, A.'],
    researcherId: 'r1',
    year: 2024,
    venue: 'AAAI',
    views: 15600,
    citations: 63,
    tags: ['reinforcement learning', 'agriculture', 'sustainability']
  }
]
