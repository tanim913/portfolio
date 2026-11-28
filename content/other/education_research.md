# Education & Research

## Education
| Qualification | Institution | When | Result |
|---|---|---|---|
| B.Sc. in Computer Science and Engineering | Ahsanullah University of Science and Technology (AUST), Dhaka | Nov 2017 – Jun 2022 | CGPA 3.013 |
| Higher Secondary Certificate | Adamjee Cantonment College, Dhaka | 2014 – 2016 | GPA 5.00 |
| Secondary School Certificate | Bangladesh Navy College, Dhaka | 2012 – 2014 | GPA 5.00 |

*(Source: the user's 2022 resume. Showing the grades is optional; decide when designing.)*

## Published research
**"A Deep Learning Approach to Distinguish Normal Pneumonia and COVID-19 Pneumonia with Segmentation of Affected Areas of Chest X-Ray Images"**
- In: *Proceedings of International Conference on Communication and Computational Technologies*, book series **Algorithms for Intelligent Systems** (Springer Nature Singapore, 2023), pp. 313–325.
- DOI: [10.1007/978-981-99-3485-0_24](https://doi.org/10.1007/978-981-99-3485-0_24)
- Authors (in order): Shreya Chakraborty, Rukaiya Fahmida, MD Habibur Rahman, **K. M. Azizullah Tanim**, Kazi A. Kalpoma.
- Origin: our B.Sc. thesis at AUST (2022), written as a team.

### The problem
COVID-19 pneumonia and ordinary (viral or bacterial) pneumonia look very alike, both in symptoms and on scans, yet they need different treatment. The standard test (RT-PCR) is slow, costly and misses cases, and CT scans are expensive and use a high radiation dose. Chest X-rays are cheap and available almost everywhere. We asked whether a deep-learning model could tell the two pneumonias apart on an ordinary chest X-ray **and** show doctors where the lungs are affected.

### What we built
A two-stage pipeline:
1. **Classify** the X-ray into one of four classes: COVID-19, COVID-19 pneumonia, normal pneumonia, or healthy.
2. If it isn't healthy, **segment** the affected lung area, so a doctor can see where the infection is and judge how severe it is.

**Data:**
- No public dataset had all four classes, so we built a balanced one from three public datasets: about 6,000 images, 1,500 per class.
- COVID-19 pneumonia images were scarce (a few hundred), so we brought that class up to 1,498 by augmentation.
- For segmentation we used 9,258 COVID-19 and 1,375 pneumonia images that come with expert ground-truth masks.

**Pre-processing:** we resized images to 224×224 and normalised them, removed noise with a bilateral filter (it keeps the texture of the lung tissue), and augmented the training set with flips, shears, shifts and small rotations.

**Classification, by transfer learning:**
- We compared several ImageNet-pretrained CNNs: the VGG, ResNet, Inception, Xception and DenseNet families.
- We kept the three best: **DenseNet161** (from a chest-X-ray model library), **ResNet152** and **VGG19**.
- We joined their outputs into one **ensemble model** with a softmax classifier on top. Learning rate 0.0001, batch size 30, 50 epochs.

**Segmentation:** a **U-Net** encoder–decoder. We tried VGG19 and ResNet50 as the backbone, and **ResNet50** was clearly better. It was trained for 150 epochs.

### Results (held-out test data)
| Classification model | Accuracy | Precision | Recall | F1 |
|---|---|---|---|---|
| VGG19 | 89.18% | 88.01% | 87.98% | 88.02% |
| ResNet152 | 88.12% | 85.32% | 86.64% | 86.13% |
| DenseNet161 | 88.67% | 86.74% | 87.12% | 87.06% |
| **Ensemble (ours)** | **90.76%** | **89.64%** | **89.77%** | **89.61%** |

| Segmentation model | Validation accuracy | Validation mean IoU |
|---|---|---|
| U-Net + VGG19 | 89.92% | 65.11% |
| **U-Net + ResNet50** | **91.48%** | **68.2%** |

**Headline for the portfolio:** 90.76% accuracy on a four-class chest X-ray problem, and a U-Net with a ResNet50 backbone that maps the infected lung area (68.2% mean IoU).

**Future work named in the paper:** collect ground-truth masks for COVID-19 pneumonia, which no dataset had, so that class could be segmented too; grow that class's dataset; and build a cloud-based screening system.

### Figures available for the portfolio
Extracted from the authors' draft into assets/paper/:
- sample X-rays of the four classes (`fig1a`–`fig1d`);
- the augmentation diagram (`fig2`);
- the ensemble architecture (`fig3`);
- the U-Net architecture (`fig4`);
- the segmentation process (`fig5`);
- the model comparison chart (`fig9`);
- **segmentation outputs**: original X-ray, network prediction and infection map, with per-lung infection percentages (`fig10a`, `fig10b`). This is the strongest single visual.

### Notes on the source
- **Source:** the authors' own draft (July 2022), shared by the user. The publication record was verified 2026-11-28 through Crossref.
- **The draft differs from the published chapter in two ways:**
  - it has six author slots, while the published chapter has five authors;
  - its abstract gives 93.48% segmentation accuracy and an F1 of 89.87%, while its own results tables give 91.48% and 89.61%.

  The tables above use the results-table figures, which are the conservative ones. Check them against the published chapter if you can.
- **The user's own part:** the draft doesn't say who did what. The portfolio credits the work as co-author of a five-person team, unless the user names their own part.

## Certifications and activities (2018)
- Skill Development for Mobile Game & Application, ICT Division, Bangladesh, 2018.
- CodeWar18, intra-AUST tech contest, 2018.
- Competitive programming: Codeforces `tanim913` and about 170 solved problems across 7 online judges (see personal/online-judge-solves.md).

## University projects (from the resume, matched to repos)
| Resume entry | Repo | In the portfolio |
|---|---|---|
| Valar Morghulis: desktop game in C/C++ with iGraphics | Valar_Morghulis (rebuilt 2026) | yes, case study |
| Mudi: e-commerce in ASP.NET Core MVC | rukaiyafahmida/Mudi (co-author) | yes, case study |
| Predicting Rain: PL/SQL on a distributed DB | rain-prediction-using-dristributed-database-system | yes, case study |
| Glass type classification: ML in Python | glass-type-classification | yes, case study |
| Quizard: Java Swing quiz game | Quizard | not picked |
| Mudi.com: e-commerce in PHP/MySQL | mudi.com | not picked |
