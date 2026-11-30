# Broad attention-sink and attention-concentration library

**2,415 bibliographic records**, including **255 classified catalog records** and 2,160 records without formal taxonomy assignments. The original 208 rows and previous 24 additions are unchanged. The expanded scope includes papers citing StreamingLLM and related attention-concentration work; exact sink keywords are not required.

[Download the complete library CSV](../exports/library.csv) · [Original snapshot](../data/library/broad-2026-10-26.json) · [Latest search update](../data/library/update-2026-11-24.json) · [Latest classification evidence](REVIEW_20261124.md) · [Classified catalog](CATALOG.md)

## Inclusion evidence

- `seed_citation_index`: OpenAlex indexes a citation edge to StreamingLLM. The index can miss or mismatch references.
- `seed_title_fulltext_index`: an exact-title full-text index query matched the seed title. This is a discovery signal and is not described as a checked citation.
- `citation_in_primary_reference_list`: the seed title or arXiv ID was found in the linked primary paper’s bibliography, with a locator and source hash.
- `attention_concentration_keywords`: arXiv title/abstract retrieval covers concentration, attention/entropy collapse, saturation, and attention entropy. Scientific relevance may still need reading.
- Prior sink/register leads and the previously contextual RATS paper remain available in this broader collection.

## Search completeness and reading depth

All pages returned by the documented queries were retrieved. The source queries yielded 54 citation-edge records and 1,971 exact-title full-text hits in OpenAlex (2,009 unique OpenAlex IDs), plus 198 arXiv concentration records. Identifier/title deduplication and reconciliation with the prior catalog produce the library total above. These are bibliographic records; publication versions without a shared identifier or title may remain separate.

The 60 newest arXiv-linked discovery records were checked for the seed reference: 57 bibliographies confirmed it; 3 HTML versions were unavailable. This convenience batch is not a representative sample. The remaining index hits are not claimed to have been read or citation-verified.

47 records have specified method/mechanism key-section checks and formal classifications; 14 have contextual key-section readings without forced sink-method labels. The original 208 classifications remain inherited. Reading a reference list alone does not verify a method classification.

The 28 October priority batch classified 15 papers already in the broad library and made six explicit context decisions. Four existing concentration readings were reassessed, so 21 decisions are not described as 21 newly read papers. A separate 27–28 October arXiv query returned zero records; this bounded result does not establish absence of relevant new work. Exact query and response hash are in the [batch audit](../data/reviews/source-review-2026-10-28.json).

The 24 November topical search screened 30 distinct leads. Seven entered the classified catalog, seven became reviewed context, and sixteen were excluded after title and abstract screening. A separate primary-source review promoted one existing citation-index lead. Fifteen papers received named primary-section readings in total. Recent OpenAlex queries returned 66 citation edges and 153 full-text title matches across 166 distinct indexed works. Reconciliation added 157 records to the previous library. [Search and reconciliation](../data/library/update-2026-11-24.json) · [Reading evidence](REVIEW_20261124.md).

Coverage remains limited by index updates, unavailable full texts, vocabulary, and unresolved publication versions. A citation can be background-only; it does not by itself establish direct sink research. Low-rank/smoothed attention and low per-query entropy also require different interpretations.

The fourteen method categories and nine application names remain intact. Unread or broader related records can have empty method labels. The broad library is a collection of potential resources for the survey, and inclusion does not automatically add a claim or citation to a frozen manuscript.

Primary index documentation: [OpenAlex citations](https://help.openalex.org/data/works/citations/) and [paging](https://help.openalex.org/api/paging/). The seed is [Efficient Streaming Language Models with Attention Sinks](https://arxiv.org/abs/2309.17453).

## Latest 100 records

The complete collection is in the CSV above. Dates below preserve their source basis; an indexed publication date is not necessarily first arXiv submission.

| Paper | Date | Reading status | Relation evidence |
|---|---|---|---|
| [Adaptive agentic security knowledge graphs with temporal augmentation for cybersecurity reasoning](https://doi.org/10.1016/j.engappai.2026.116738) | 2026-11-21 | index_metadata_only | seed_citation_index |
| [BusemannFormer: Horospherical Self-Attention for Hyperbolic Graph Transformers](https://arxiv.org/abs/2611.27167) | 2026-11-20 | key_sections_checked_context | november_related_keywords |
| [Scoring-Driven Context Memory and Token Optimization for Rapid Prototyping of Scalable Multimodal Intelligent Agents: The MERIT Framework](https://doi.org/10.55708/js0511005) | 2026-11-19 | index_metadata_only | seed_title_fulltext_index |
| [When Calibration Data Become Training Data: Specialization and Self-Generated Text in Learned Low-Rank Compression of Large Language Models](https://doi.org/10.3390/informatics13110201) | 2026-11-19 | index_metadata_only | seed_citation_index |
| [Aggron: Aggressive Compression of Agentic KV Caches during Head-of-Line Stalls in the Request Queue](https://arxiv.org/abs/2611.26435) | 2026-11-19 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Beyond the Sink Interpretation: Radial Attention in Flow-Based VLA Policies](https://arxiv.org/abs/2611.26385) | 2026-11-19 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [HiSA: Sparsifying the Hidden Dimension of RoPE Attention in LLMs](https://arxiv.org/abs/2611.26363) | 2026-11-19 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Sightline: Calibrated Data-Flow Summaries for LLM-Integrated Applications](https://arxiv.org/abs/2611.26221) | 2026-11-19 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [KeyMem: Temporal Occupancy Control for Robust Streaming VideoLLM Memory](https://arxiv.org/abs/2611.25649) | 2026-11-19 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Fold the Loop: Decoding-Time KV Memory for Looped Vision-Language Models](https://arxiv.org/abs/2611.25369) | 2026-11-19 | index_metadata_only | seed_title_fulltext_index |
| [Structured sparse attention for accelerating long-context diffusion language models](https://doi.org/10.3389/frai.2026.1993541) | 2026-11-18 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Twindex: Index Cache Offloading with Coarse-to-Fine Selection for Long-Context Sparse-Attention Serving](https://arxiv.org/abs/2611.25078) | 2026-11-18 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Read Together, Answer Apart: How Earlier Questions Help Vision-Language Models Look](https://arxiv.org/abs/2611.24785) | 2026-11-18 | index_metadata_only | seed_title_fulltext_index |
| [CanopyKV: Remember beyond the Crop for Fast Active Visual Reasoning](https://arxiv.org/abs/2611.24373) | 2026-11-18 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Keep the Reasoning, Read the Image: On-Demand Visual KV for Multi-Turn Reasoning VLMs](https://arxiv.org/abs/2611.23769) | 2026-11-18 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Beyond the Sink Token: Sink-Guided Key Editing in Vision-Language Models](https://arxiv.org/abs/2611.23516) | 2026-11-17 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [DexAttention: Distributed Sparse Attention through Rapid Online Planning and Persistent GPU Execution](https://arxiv.org/abs/2611.23512) | 2026-11-17 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [BOS Summary: The First Token Matters](https://arxiv.org/abs/2611.23508) | 2026-11-17 | key_sections_checked | source_reviewed_catalog; seed_title_fulltext_index; november_sink_keywords |
| [Bits, Not Boxes: Label-Free Layer Selection for Visual Localization in VLMs](https://arxiv.org/abs/2611.23432) | 2026-11-17 | key_sections_checked | source_reviewed_catalog; seed_citation_index; seed_title_fulltext_index; november_sink_keywords |
| [Spool: Low-Latency Streaming Inference for Hybrid Vision-Language Models](https://arxiv.org/abs/2611.23228) | 2026-11-17 | index_metadata_only | seed_title_fulltext_index |
| [FastFrames: Video Generation at Interactive Latency](https://arxiv.org/abs/2611.23226) | 2026-11-17 | index_metadata_only | seed_title_fulltext_index |
| [Storing the Gemma 4 K=V Cache Once: Exact Global-KV Memory Savings in a Paged Serving Engine with Unchanged Attention Kernels](https://arxiv.org/abs/2611.23035) | 2026-11-17 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Code World Model 2.0: Towards Infinite Controllable Video Generation](https://arxiv.org/abs/2611.22925) | 2026-11-17 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Cross-Modal StateKV Injection for Communication in Multi-LLM Systems across Temporal Segments](https://arxiv.org/abs/2611.22304) | 2026-11-17 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Communicate the Change: Efficient Expert Parallelism via Activation Compression](https://arxiv.org/abs/2611.22215) | 2026-11-17 | index_metadata_only | seed_title_fulltext_index |
| [RISA: Recoverable Sparse Attention for Block-Diffusion Language Models](https://arxiv.org/abs/2611.22191) | 2026-11-17 | index_metadata_only | seed_title_fulltext_index |
| [HyCoInfer: Cloud-Edge Collaborative Inference for Large Language Models on Heterogeneous GPU-FPGA Architectures](https://arxiv.org/abs/2611.22086) | 2026-11-17 | index_metadata_only | seed_title_fulltext_index |
| [Memory-On-Demand: Bounded-Context Recall of Unbounded Interaction History via RAG in Multi-agent LLM Systems](https://doi.org/10.1007/978-3-032-44237-6_13) | 2026-11-16 | index_metadata_only | seed_citation_index |
| [Global Importance Estimation for KV Cache Eviction](https://arxiv.org/abs/2611.24969) | 2026-11-16 | index_metadata_only | seed_title_fulltext_index |
| [DreamFAR: Real-Time and Long-Horizon Interaction with Diverse Objects](https://arxiv.org/abs/2611.22001) | 2026-11-16 | index_metadata_only | seed_title_fulltext_index |
| [Large Language Models as Nonlinear Dynamical Systems: The Three Clocks of Depth, Training, and Generation](https://arxiv.org/abs/2611.21983) | 2026-11-16 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Lost in a Few Heads: Diagnosing and Repairing Block Selection in Sparse Attention](https://arxiv.org/abs/2611.21917) | 2026-11-16 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Reference Forcing: Long Video Generation with Region-Guided Drift Correction](https://arxiv.org/abs/2611.21559) | 2026-11-16 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [SemiNovo: Learning Beyond Search-Identified Spectra for De Novo Peptide Sequencing](https://arxiv.org/abs/2611.21079) | 2026-11-16 | index_metadata_only | seed_title_fulltext_index |
| [RoShift: Lazy Shift and Weight-aware Rotation for Activation Sparsity in LLM Inference](https://arxiv.org/abs/2611.20549) | 2026-11-16 | index_metadata_only | seed_title_fulltext_index |
| [GaugeRoPE: RoPE-Compatible Executable Latent Attention](https://arxiv.org/abs/2611.20524) | 2026-11-16 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Attention Sinks as Spectral Spikes: A Mechanism Analysis of Gated Attention](https://arxiv.org/abs/2611.20403) | 2026-11-16 | key_sections_checked | source_reviewed_catalog; seed_title_fulltext_index; november_sink_keywords |
| [Making Preemption Productive in Long-Output LLM Serving](https://arxiv.org/abs/2611.20106) | 2026-11-15 | index_metadata_only | seed_title_fulltext_index |
| [A phase diagram for training and inference in language models](https://arxiv.org/abs/2611.19848) | 2026-11-15 | index_metadata_only | seed_title_fulltext_index |
| [JetFire: Approximate-then-Correct Attention on Hybrid Memory for Long-Context LLM Inference](https://doi.org/10.1145/3828523.3857090) | 2026-11-14 | index_metadata_only | seed_title_fulltext_index |
| [SptcAttn: Accelerating Long-Context Attention with Diagonal Stripes using Sparse Tensor Core](https://doi.org/10.1145/3828523.3857028) | 2026-11-14 | index_metadata_only | seed_title_fulltext_index |
| [Bilateral Log-Linear Attention](https://arxiv.org/abs/2611.18974) | 2026-11-13 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Mutable Inference: Architecting LLM Accelerators for Inference-Time Learning](https://arxiv.org/abs/2611.18523) | 2026-11-13 | index_metadata_only | seed_title_fulltext_index |
| [Gamer: A Generalist Vision-Language-Action Foundation Model for Long-Horizon Real-Time Game Agent](https://arxiv.org/abs/2611.18397) | 2026-11-13 | index_metadata_only | seed_title_fulltext_index |
| [Eco3R: Pinned-Key Inference for Efficient and Streamable Feed-Forward 3D Reconstruction from Long Videos](https://arxiv.org/abs/2611.18099) | 2026-11-13 | index_metadata_only | seed_title_fulltext_index |
| [RecMem: Recurrent Memory Compression for Long-Sequence Generative Recommendation](https://arxiv.org/abs/2611.17921) | 2026-11-13 | index_metadata_only | seed_title_fulltext_index |
| [Training-Free Acceleration of Multi-View 3D Transformers via Regime-Aware Attention Approximation](https://arxiv.org/abs/2611.17629) | 2026-11-13 | index_metadata_only | seed_title_fulltext_index |
| [HeMeR: Heterogeneous Memory Reconciliation for Embodied Agents via Structured KV Reuse](https://arxiv.org/abs/2611.16487) | 2026-11-12 | index_metadata_only | seed_title_fulltext_index |
| [TraceKV: Policy-Preserving Low-Rank KV Cache Compression for Reasoning Vision-Language Models](https://arxiv.org/abs/2611.15569) | 2026-11-11 | index_metadata_only | seed_title_fulltext_index |
| [MAGIC: Modality-Aware Gini Inspection for Clinical Hallucination Detection in LMMs](https://arxiv.org/abs/2611.15530) | 2026-11-11 | key_sections_checked_context | november_related_keywords |
| [Protected Unbiased Sparsification: A Sharp Loewner Curve](https://arxiv.org/abs/2611.15247) | 2026-11-11 | index_metadata_only | seed_title_fulltext_index |
| [Lazare, veni foras: Reprogramming Dormant Neurons to Backdoor AI Agents](https://arxiv.org/abs/2611.15118) | 2026-11-11 | index_metadata_only | seed_title_fulltext_index |
| [DiFiT: Distribution-Fidelity-guided Visual Token Pruning for Multimodal Large Language Models](https://arxiv.org/abs/2611.15069) | 2026-11-11 | index_metadata_only | seed_title_fulltext_index |
| [AutoAssumption: Searching over Assumptions Discovers ML-Systems Algorithms](https://arxiv.org/abs/2611.14844) | 2026-11-10 | index_metadata_only | seed_title_fulltext_index |
| [One Policy for 100 Household Tasks: Our Solution for the 2026 BEHAVIOR Challenge](https://arxiv.org/abs/2611.14432) | 2026-11-10 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [SinkState: On-the-Fly SVD of Recurrent States for Efficient Hybrid LLM Serving](https://arxiv.org/abs/2611.14246) | 2026-11-10 | key_sections_checked_context | november_sink_keywords |
| [Few-Step Streaming Video Generation via Condition Shifting](https://arxiv.org/abs/2611.14033) | 2026-11-10 | index_metadata_only | seed_title_fulltext_index |
| [AURA: Auditory Spatial Intelligence via a Unified Representation from a General-Audio Encoder through Complete Alignment](https://arxiv.org/abs/2611.13687) | 2026-11-10 | index_metadata_only | seed_title_fulltext_index |
| [OpticalRAG: Pixel-Space Compression for Token-Efficient Retrieval-Augmented Generation](https://arxiv.org/abs/2611.13675) | 2026-11-10 | index_metadata_only | seed_title_fulltext_index |
| [Massive Activations Confound Sparse Autoencoders](https://arxiv.org/abs/2611.13548) | 2026-11-10 | key_sections_checked | source_reviewed_catalog; seed_title_fulltext_index; november_related_keywords |
| [ModUni: Unified Visual Tokenization via Pre-Quantization Gating](https://doi.org/10.1145/3767308.3835053) | 2026-11-09 | index_metadata_only | seed_citation_index |
| [SemStream: Semantic Boundary-Aware Memory for Streaming Video Understanding](https://doi.org/10.1145/3767308.3835466) | 2026-11-09 | index_metadata_only | seed_citation_index |
| [Rank-Preserving KV Cache Compression for Large Vision-Language Models](https://doi.org/10.1145/3767308.3835410) | 2026-11-09 | index_metadata_only | seed_citation_index |
| [DualAnchor: Structure-Aware Inference Optimization for Think-Once-Answer-Twice Video LMMs](https://doi.org/10.1145/3767308.3835273) | 2026-11-09 | index_metadata_only | seed_citation_index |
| [LinkCLAW: Link Sparse Attention for Consumer-grade Local Agent Workflow](https://doi.org/10.1145/3767308.3836053) | 2026-11-09 | index_metadata_only | seed_citation_index |
| [Why LLMs Refuse to Summarize More in Long Contexts?](https://doi.org/10.21203/rs.3.rs-11639533/v1) | 2026-11-09 | index_metadata_only | seed_title_fulltext_index |
| [Looping Deeper Without Growing the KV Cache: Recurrent Depth for Causal Encoder-Decoders](https://arxiv.org/abs/2611.13378) | 2026-11-09 | index_metadata_only | seed_title_fulltext_index |
| [STAR: Semantic-Criticality Tiered Allocation of Radio Resources via Zero-Shot Learning](https://arxiv.org/abs/2611.13238) | 2026-11-09 | index_metadata_only | seed_title_fulltext_index |
| [Everything in its right place: attention is a radio head](https://arxiv.org/abs/2611.13146) | 2026-11-09 | index_metadata_only | seed_title_fulltext_index |
| [HIST3R: Decomposing and Rectifying State Updates with History for Streaming 3D Reconstruction](https://arxiv.org/abs/2611.12011) | 2026-11-09 | index_metadata_only | seed_title_fulltext_index |
| [Learning to remember: advances in memory mechanisms for large language models](https://arxiv.org/abs/2610.35089) | 2026-11-09 | index_metadata_only | seed_title_fulltext_index |
| [Video-MemComp: Taylor-Guided Sensitivity-Aware Memory Management for Streaming Video Understanding](https://arxiv.org/abs/2610.32784) | 2026-11-09 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [MOON3.0: Reasoning-aware Multimodal Representation Learning for E-commerce Product Understanding](https://arxiv.org/abs/2604.00513) | 2026-11-09 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Editable Video Context: Mid-Context KV-Cache Reuse for Context-Managing Video LLMs](https://arxiv.org/abs/2611.18718) | 2026-11-08 | index_metadata_only | seed_title_fulltext_index |
| [Coverage-Verified Sparse Attention: Closed-Loop Quality Control for Long-Context LLM Decoding](https://arxiv.org/abs/2611.10634) | 2026-11-07 | index_metadata_only | seed_title_fulltext_index |
| [Large Language Models without QK-Normalization](https://arxiv.org/abs/2611.10560) | 2026-11-07 | index_metadata_only | seed_title_fulltext_index |
| [CALFA-KV: Joint Calibration and Fisher-Guided Anchors for 1-Bit KV Cache Compression](https://arxiv.org/abs/2611.10511) | 2026-11-07 | index_metadata_only | seed_title_fulltext_index |
| [Attention-Derived Dependency Cut for Independent KV-Cache Reuse in Agent Memory](https://doi.org/10.53941/ijndi.2026.100023) | 2026-11-06 | index_metadata_only | seed_title_fulltext_index |
| [PACE: Keeping the Right Tokens in the KV Cache Is Not Enough for Long-Horizon LLM Agents](https://arxiv.org/abs/2611.10240) | 2026-11-06 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Retrofitting Unbounded Context onto Stock Language Models](https://arxiv.org/abs/2611.10141) | 2026-11-06 | index_metadata_only | seed_citation_index |
| [BitDecoding-FP4: Native FP4 KV Cache Decoding via Algorithm-System Co-Design](https://arxiv.org/abs/2611.09825) | 2026-11-06 | index_metadata_only | seed_title_fulltext_index |
| [Attend at the Right Resolution: Head-Adaptive Sparse Attention via Query-Key Interaction Structure](https://arxiv.org/abs/2611.09700) | 2026-11-06 | index_metadata_only | seed_title_fulltext_index |
| [Transformer-FSQ: Discrete Latents for Extreme KV-Cache Compression](https://arxiv.org/abs/2611.09598) | 2026-11-06 | index_metadata_only | seed_title_fulltext_index |
| [TimeOmni-Live: Continuous & Live Time Series Understanding with Long-Term Memory](https://arxiv.org/abs/2611.09502) | 2026-11-06 | index_metadata_only | seed_title_fulltext_index |
| [Trajectory Forcing: Exploiting Diffusion Trajectories for Autoregressive Long Video Generation](https://arxiv.org/abs/2611.09096) | 2026-11-06 | index_metadata_only | seed_title_fulltext_index |
| [SORT: A Systematically Optimized Ranking Transformer for Industrial-scale Recommenders](https://arxiv.org/abs/2603.03988) | 2026-11-06 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [Sliding Window Attention with Auditable Chemical Sinks for Long-Sequence Molecular Transformation Modeling](https://doi.org/10.26434/chemrxiv.15011767/v1) | 2026-11-05 | index_metadata_only | seed_title_fulltext_index |
| [From reasoning to SMILES: A semantic boundary-guided generation framework for single-step retrosynthesis](https://doi.org/10.1016/j.chemolab.2026.105939) | 2026-11-05 | index_metadata_only | seed_citation_index |
| [Enabling Retraining-Free Accurate Inference in Analog Compute in Memory Accelerators](https://arxiv.org/abs/2611.08693) | 2026-11-05 | index_metadata_only | seed_title_fulltext_index |
| [VoluCompose: Constructing Compact Volumetric Visual Representations for Medical Image Understanding](https://arxiv.org/abs/2611.08649) | 2026-11-05 | key_sections_checked_context | november_related_keywords |
| [First-Token Attraction in Mamba Dynamics](https://arxiv.org/abs/2611.08303) | 2026-11-05 | key_sections_checked_context | seed_title_fulltext_index; november_sink_keywords |
| [Learning Robotic World Models with Semantic and Visual Feedback](https://arxiv.org/abs/2611.07850) | 2026-11-05 | index_metadata_only | seed_citation_index; seed_title_fulltext_index |
| [CAMP: Context-Aware Mapping and Placement for LLMs on 3D-IMC Arrays](https://arxiv.org/abs/2611.07707) | 2026-11-05 | index_metadata_only | seed_title_fulltext_index |
| [The Gating Mechanism of KV Cache Eviction](https://arxiv.org/abs/2611.07605) | 2026-11-05 | index_metadata_only | seed_title_fulltext_index |
| [Reducing Representational Interference in Retrieval Embeddings with Trainable Prefix Tokens](https://arxiv.org/abs/2611.07298) | 2026-11-05 | key_sections_checked | source_reviewed_catalog; seed_citation_index; seed_title_fulltext_index; november_sink_keywords |
| [TriAttention: Unified Sparse Mixed-Precision Attention for Long-Context LLM Inference](https://arxiv.org/abs/2611.07256) | 2026-11-05 | index_metadata_only | seed_title_fulltext_index |
| [Recursive Sparse Attention: Million-Token Length Extrapolation at Logarithmic Cost](https://arxiv.org/abs/2611.07232) | 2026-11-04 | index_metadata_only | seed_title_fulltext_index |
| [LowRAM: Low-Rank Keys and Amortised Values for Composable KV Cache Compression at Test-Time](https://arxiv.org/abs/2611.07025) | 2026-11-04 | index_metadata_only | seed_title_fulltext_index |
| [Accelerating Long-Context Decoding in Large-Scale Hybrid LLMs Without Retraining](https://arxiv.org/abs/2611.06133) | 2026-11-04 | index_metadata_only | seed_title_fulltext_index |
| [Shallow Encoding Emits Deep Memories](https://arxiv.org/abs/2611.06084) | 2026-11-04 | index_metadata_only | seed_title_fulltext_index |
