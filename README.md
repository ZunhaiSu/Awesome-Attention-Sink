<h1 align="center">🚀 Attention Sink in Transformers</h1>
<p align="center"><strong>A Survey on Utilization, Interpretation, and Mitigation</strong></p>

<div align="center">

[![arXiv 2604.10098](https://img.shields.io/badge/arXiv-2604.10098-b31b1b?style=flat)](https://arxiv.org/abs/2604.10098)
[![Curated Paper List — 280 papers](https://img.shields.io/badge/Curated%20Paper%20List-280%20papers-246b77?style=flat)](https://zunhaisu.github.io/Awesome-Attention-Sink/)
[![Awesome](https://awesome.re/badge.svg)](https://awesome.re)
[![GitHub stars](https://img.shields.io/github/stars/ZunhaiSu/Awesome-Attention-Sink?style=social)](https://github.com/ZunhaiSu/Awesome-Attention-Sink/stargazers)<br>
[![HKU — The University of Hong Kong](https://img.shields.io/badge/HKU-The%20University%20of%20Hong%20Kong-295c9f?style=flat)](https://www.hku.hk/)
[![Meituan — LongCat Team](https://img.shields.io/badge/Meituan-LongCat%20Team-14784e?style=flat)](https://github.com/meituan-longcat)
[![THU — Tsinghua University](https://img.shields.io/badge/THU-Tsinghua%20University-7545ae?style=flat)](https://www.tsinghua.edu.cn/en/)

</div>

---

## 📚 Table of Contents

- [Latest News](#-latest-news)
- [Overview](#-overview)
- [Research Trends](#-research-trends)
- [Three Research Objectives](#-three-research-objectives)
- [Paper List](#-paper-list)
- [Citation](#-citation)
- [Contact](#-contact)

---

## 🔥 Latest News

- **[2026-11-30]** 🚀 **Meet the new HTML Paper List!** We built a searchable companion to the survey, with paper summaries and a reading list for saved studies. [Explore the Paper List](https://zunhaisu.github.io/Awesome-Attention-Sink/)
- **[2026-11-30]** 📚 **Survey update.** As research on attention sinks grows, we’ve expanded our survey by **72 papers**, from **208 to 280**. The update covers new work on Looped Transformers, hybrid linear attention, and autoregressive video diffusion. *Updated manuscript forthcoming.* <!-- Replace the status with a versioned manuscript link when the revision is public. -->
- **[2026-06-05]** 📊 **Paper list migrated!** The surveyed paper list moved to an online spreadsheet for easier searching and continuous updates.
- **[2026-06-05]** 📚 **Update!** The second arXiv version added **50+ new papers** and a dedicated subsection on attention sinks in Diffusion Transformers. Thank you for all the feedback! [arXiv v2](https://arxiv.org/abs/2604.10098v2)
- **[2026-04-14]** ✨ We thanked the authors of related work for their contributions, shared that we were preparing the survey for journal submission, and invited readers to suggest papers for the list.
- **[2026-04-14]** 🎉 We announced the arXiv release of *Attention Sink in Transformers: A Survey on Utilization, Interpretation, and Mitigation*. [arXiv v1](https://arxiv.org/abs/2604.10098v1)
- **[2026-04-11]** 🚀 Repository launched to track the latest progress in attention sink research.

---

## 📖 Overview

**Attention sinks** are token positions that repeatedly attract a disproportionate share of attention, often despite carrying little information relevant to the query. We review how sinks arise across Transformer architectures and how they affect interpretability, inference, and training.

<div align="center">
  <img src="Figures/paper_overview.png" alt="The survey framework across model architectures, research objectives, and applications" width="95%">
  <br>
  <em>Figure 1. Survey framework across architectures, research objectives, and applications.</em>
</div>

## 📈 Research Trends

<div align="center">
  <a href="Figures/num_research.png"><img src="Figures/num_research.png" alt="Publication trends in the 280-paper list. By period, 2019–2022 has 5 papers, followed by 3 in 2023, 36 in 2024, 99 in 2025, and 137 in 2026 through November 30. The cumulative counts are 280 overall, 165 for utilization, 127 for interpretation, and 53 for mitigation. Objectives can overlap." width="95%"></a>
  <br>
  <em>Figure 2. Papers surveyed through 30 November 2026.</em>
</div>

## 🔍 Three Research Objectives

We group studies by their research objective. The same technique can serve different objectives, and one study can address more than one.

### Fundamental Utilization

> Use sink behavior in an existing model or train dedicated tokens to take on that role.

- **Sink Token Preservation.** Keep selected sink positions accessible when applying sparse attention or compressing the KV cache.
- **Attention Redistribution.** Redirect attention from identified sinks toward task-relevant tokens or recalibrate attention scores in an existing model.
- **Learnable Prefix Tokens.** Learn auxiliary prefixes or registers that can receive sink attention or support internal computation.
- **Sink Token Repurposing.** Reuse sink-associated representations or positions for tasks such as context compression or visual aggregation.

### Mechanistic Interpretation

> Explain how sinks form and what they contribute to computation, using attention measurements, representation analyses, and targeted interventions.

- **Softmax Limitations and No-Op Theory.** For each query, softmax makes a head distribute a fixed total of attention. Allocating mass to a position whose value contributes little to the output can help the head make a small update.
- **Outlier Circuits.** Trace how particular weights and activation outliers affect the query and key projections that produce sink attention.
- **Implicit Attention Bias.** Test whether sinks contribute a similar output component across inputs or rescale other tokens' contributions.
- **Geometric Anchoring.** Relate repeated attention to alignments and shared directions in queries, keys, and hidden states.
- **Other Mechanistic Interpretations.** Study additional explanations, including positional biases and the hypothesis that sinks limit excessive mixing across tokens.

### Strategic Mitigation

> Reduce reliance on native sinks through changes to model design, pre-training, or adaptation.

- **Gated Attention Mechanisms.** Train gates on head outputs or value states so the model can directly attenuate an update.
- **Modified Softmax Functions.** Change the normalization rule or its input logits to alter how attention mass is allocated.
- **Learnable Attention Bias.** Learn bias terms or explicit attention slots that give the model an alternative way to allocate attention or control its output.
- **Pre-training Interventions.** Change the objective, optimizer, or parameterization during pre-training to affect outlier growth or sink dependence.
- **Other Mitigation Techniques.** Use other architectural or training changes, such as residual rescaling, altered normalization layers, or auxiliary losses.

---

## 📑 Paper List

**[Open the Attention Sink Paper List](https://zunhaisu.github.io/Awesome-Attention-Sink/)**

The Paper List has one row for each of the **280 distinct papers** in Appendix A.1 of the forthcoming revision.

### How we curated the Paper List

- **Deduplication and ordering.** Preprints and published versions of the same study share one entry. The original entries keep their order, followed by new papers in appendix order.
- **Classification and evidence.** We use the survey's formal category names and retain separate classifications for each architecture. When the appendix assigns an evidence status, the paper details distinguish direct from related evidence.
- **Sources and summaries.** Each title links directly to the source. Entries pair checked publication details with an expandable summary and a BibTeX record.

### Browse and export

Search by title, author, or topic. Combine category, architecture, and application filters to narrow the results. Star papers to revisit them under **Saved**. Export the filtered results as CSV or the full list as BibTeX.

To suggest a paper or report a correction, email Zunhai Su. [zunhai.su@connect.hku.hk](mailto:zunhai.su@connect.hku.hk)

## 🌟 Citation

Use this BibTeX to cite the public June 2026 arXiv edition.

```bibtex
@article{su2026attention,
  title={Attention sink in transformers: A survey on utilization, interpretation, and mitigation},
  author={Su, Zunhai and Zhang, Hengyuan and Wu, Wei and Zhang, Yifan and Liu, Yaxiu and Xiao, He and Yang, Qingyao
          and Sun, Yuxuan and Yang, Rui and Zhang, Chao and Xiong, Jing and Shen, Hui and Fan, Keyu and Ye, Weihao
          and Tao, Chaofan and Wu, Taiqiang and Wan, Zhongwei and Zhang, Tiantian and Yan, Bowen and Li, Zhen and Zhang, Yiming
          and Xie, Congkai and Qian, Yulei and Xie, Yuchen and Wu, Yik-Chung and Yang, Hongxia and Wong, Ngai},
  journal={arXiv preprint arXiv:2604.10098},
  year={2026}
}
```

## 📧 Contact

For questions about the survey, please contact the corresponding author, **Zunhai Su**, at [zunhai.su@connect.hku.hk](mailto:zunhai.su@connect.hku.hk).
