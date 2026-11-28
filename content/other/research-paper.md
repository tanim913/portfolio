# A Deep Learning Approach to Distinguish Normal Pneumonia and COVID-19 Pneumonia with Segmentation of Affected Areas of Chest X-Ray Images

## The publication
- In *Proceedings of International Conference on Communication and Computational Technologies*, book series **Algorithms for Intelligent Systems**, Springer Nature Singapore, 2023, pp. 313–325.
- DOI: [10.1007/978-981-99-3485-0_24](https://doi.org/10.1007/978-981-99-3485-0_24)
- Authors: Shreya Chakraborty, Rukaiya Fahmida, MD Habibur Rahman, **K. M. Azizullah Tanim**, Kazi A. Kalpoma.
- It grew out of our B.Sc. thesis at Ahsanullah University of Science and Technology (2022), written as a team.

## The problem
COVID-19 pneumonia and ordinary (viral or bacterial) pneumonia look very alike, both in symptoms and on scans, yet they need different treatment. The standard test (RT-PCR) is slow, costly and misses cases, and CT scans are expensive and use a high radiation dose. Chest X-rays are cheap and available almost everywhere. We asked whether a deep-learning model could tell the two pneumonias apart on an ordinary chest X-ray **and** show doctors where the lungs are affected.

## What we built
A two-stage pipeline:
1. **Classify** the X-ray into one of four classes: COVID-19, COVID-19 pneumonia, normal pneumonia, or healthy.
2. If it isn't healthy, **segment** the affected lung area, so a doctor can see where the infection is and judge how severe it is.

### Data
- No public dataset had all four classes, so we built a balanced one from three public datasets: about 6,000 images, 1,500 per class.
- COVID-19 pneumonia images were scarce, so we brought that class up to 1,498 by augmentation.
- For segmentation we used 9,258 COVID-19 and 1,375 pneumonia images that come with expert ground-truth masks.

### Pre-processing
Images resized to 224×224 and normalised, noise removed with a bilateral filter (it keeps the texture of the lung tissue), and the training set augmented with flips, shears, shifts and small rotations.

### Classification by transfer learning
- We compared ImageNet-pretrained CNNs from the VGG, ResNet, Inception, Xception and DenseNet families.
- We kept the three best, **DenseNet161**, **ResNet152** and **VGG19**, and joined their outputs into one **ensemble** with a softmax classifier on top.

### Segmentation
A **U-Net** encoder–decoder. We tried VGG19 and ResNet50 as the backbone, and **ResNet50** was clearly better.

## Results on held-out test data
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

## Future work named in the paper
Collect ground-truth masks for COVID-19 pneumonia, which no dataset had, so that class can be segmented too; grow that class's dataset; and build a cloud-based screening system.
