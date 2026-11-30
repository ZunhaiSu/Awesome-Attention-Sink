<h1 align="center">Attention Sink in Transformers<br>A Survey on Utilization, Interpretation, and Mitigation</h1>

<div align="center">

[Read the survey](https://arxiv.org/abs/2604.10098) · [PDF](https://arxiv.org/pdf/2604.10098) · [Online paper list](https://zunhaisu.github.io/Awesome-Attention-Sink/)

[![Awesome](https://awesome.re/badge.svg)](https://awesome.re)
[![GitHub stars](https://img.shields.io/github/stars/ZunhaiSu/Awesome-Attention-Sink?style=social)](https://github.com/ZunhaiSu/Awesome-Attention-Sink/stargazers)

</div>

## Latest News

- **2026-11-30.** The [June 5 arXiv appendix](https://arxiv.org/abs/2604.10098v2) listed **208 references across 222 architecture entries**. The revised appendix covers **273 distinct papers across 303 entries**. The update expands coverage of hybrid and looped Transformers, including *LT2*, and adds recent work such as *State Space Attention* and *Agentic LongLive*. [Online paper list](https://zunhaisu.github.io/Awesome-Attention-Sink/)
- **2026-11-24.** Eight additions brought the companion catalog from **247 to 255 papers** after review of selected sections in the primary sources. [Source review and classification](docs/REVIEW_20261124.md)
- **2026-06-05.** The second arXiv version added more than 50 papers and a dedicated subsection on Diffusion Transformers. [arXiv v2](https://arxiv.org/abs/2604.10098v2)
- **2026-04-11.** The first version of the survey appeared on arXiv. [arXiv v1](https://arxiv.org/abs/2604.10098v1)

## Overview

Attention sinks are positions that repeatedly receive a disproportionate share of attention. The survey examines how models use these positions, what computations they support, and how changes to training or architecture can reduce dependence on them.

<div align="center">
  <img src="Figures/paper_overview.png" alt="The survey framework across model architectures, research objectives, and applications" width="95%">
</div>

### Three research objectives

- **Fundamental Utilization.** Use sink-associated computation in existing models or assign it to dedicated tokens. The categories are Sink Token Preservation, Attention Redistribution, Learnable Prefix Tokens, and Sink Token Repurposing.
- **Mechanistic Interpretation.** Explain how sinks form and what they do. The categories are Softmax Limitations and No-Op Theory, Outlier Circuits, Implicit Attention Bias, Geometric Anchoring, and Other Mechanistic Interpretations.
- **Strategic Mitigation.** Change training or model design to reduce dependence on native sinks. The categories are Gated Attention Mechanisms, Modified Softmax Functions, Learnable Attention Bias, Pre-training Interventions, and Other Mitigation Techniques.

<div align="center">
  <img src="Figures/num_research.png" alt="Cumulative literature counts and research trends in the original survey" width="80%">
  <br>
  <em>Literature trends in the original public edition.</em>
</div>

## Paper List

**[Browse the online literature library](https://zunhaisu.github.io/Awesome-Attention-Sink/)**

- **Survey appendix** follows Appendix A.1 of the revised long manuscript. It lists **273 distinct papers in 303 architecture entries** and includes direct (D) and related (R) evidence marks.
- **Companion catalog** contains **255 papers**, starting with the **208 original entries in their original order**, followed by 47 source-reviewed additions. [Open the companion catalog](https://zunhaisu.github.io/Awesome-Attention-Sink/#catalog)
- **All resources** includes **2,415 records** for broader discovery, including unclassified citation and keyword leads.

The HTML tables retain the original ten columns and the survey's category names. Use the filters to narrow results by model, category, application, or reading status. Open a paper's details to see source notes and BibTeX when available. [Library format and maintenance](docs/WEB_LIBRARY.md) · [Contribute a paper or correction](CONTRIBUTING.md)

## Citation

```bibtex
@article{su2026attention,
  title={Attention Sink in Transformers: A Survey on Utilization, Interpretation, and Mitigation},
  author={Su, Zunhai and Zhang, Hengyuan and Wu, Wei and Zhang, Yifan and Liu, Yaxiu and Xiao, He and Yang, Qingyao and Sun, Yuxuan and Yang, Rui and Zhang, Chao and others},
  journal={arXiv preprint arXiv:2604.10098},
  year={2026}
}
```

## Contact

For additions, corrections, or questions about the survey, open a repository issue or contact Zunhai Su. [zunhai.su@connect.hku.hk](mailto:zunhai.su@connect.hku.hk)
