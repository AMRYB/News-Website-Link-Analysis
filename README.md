# News Website Link Analysis

A practical data mining project that analyzes BBC News articles through hyperlink-based network analysis and BERT-based text analysis. The project includes a polished web presentation, cleaned datasets, exported ranking results, and the original Jupyter notebooks used to generate the analysis.

## Project Overview

This project studies how news articles are connected through links and how their textual content can be grouped or classified using machine learning. It combines two main analytical directions:

1. **Link Analysis**: Building a directed graph of BBC News pages and ranking articles using PageRank, HITS, and degree-based metrics.
2. **BERT-based Text Analysis**: Applying transformer-based NLP techniques to classify and cluster news articles based on their content.

The final output is presented as an interactive static website that displays the project workflow, notebook sections, code cells, saved outputs, charts, and exported result files.

## Features

- Interactive web presentation for the full project
- BBC News article collection and preprocessing workflow
- Directed graph construction from article hyperlinks
- PageRank, HITS authority, HITS hub, and out-degree ranking outputs
- Association rule mining from cleaned article terms
- BERT-based article classification
- BERT embedding extraction and K-Means clustering
- Visualization previews with zoom and pan controls
- Exported CSV and XLSX datasets
- Embedded notebook explanations, code cells, and outputs

## Project Structure

```text
News-Website-Link-Analysis-main/
│
├── index.html
│
├── assets/
│   ├── css/
│   │   └── styles.css
│   │
│   ├── js/
│   │   ├── app.js
│   │   └── project-notebook-data.js
│   │
│   ├── notebooks/
│   │   ├── Task_1.ipynb
│   │   └── Task_2.ipynb
│   │
│   ├── csv/
│   │   ├── authorities_results.csv
│   │   ├── bbc_news_clean.csv
│   │   ├── bert_classification_results.csv
│   │   ├── bert_clustering_results.csv
│   │   ├── cleaned_bbc_news_dataset.csv
│   │   ├── hubs_results.csv
│   │   ├── outdegree_results.csv
│   │   └── pagerank_results.csv
│   │
│   └── xlsx/
│       └── bbc_news_articles.xlsx
│
└── README.md
```

## Main Tasks

### Task 1: Link Analysis

Task 1 focuses on collecting and analyzing BBC News article links. It includes:

- Collecting BBC article URLs
- Scraping article titles, content, and links
- Cleaning duplicated and invalid records
- Creating a directed article graph
- Calculating graph metrics such as:
  - PageRank
  - HITS authority score
  - HITS hub score
  - Out-degree
- Exporting ranking results to CSV files
- Applying association rule mining to discover recurring term relationships

### Task 2: BERT-based Analysis

Task 2 focuses on analyzing article text using BERT-based NLP methods. It includes:

- Loading the cleaned BBC News dataset
- Creating weak labels from article topic keywords
- Tokenizing article text using BERT tokenizer
- Training and evaluating a BERT classification model
- Extracting BERT embeddings
- Applying K-Means clustering
- Reducing embedding dimensions using PCA
- Exporting classification and clustering results

## Dataset and Output Files

| File | Description |
|---|---|
| `bbc_news_clean.csv` | Cleaned BBC News article dataset with article content and link features |
| `cleaned_bbc_news_dataset.csv` | Additional cleaned dataset used for text analysis |
| `bbc_news_articles.xlsx` | Excel version of the collected article data |
| `pagerank_results.csv` | Articles ranked by PageRank score |
| `authorities_results.csv` | Articles ranked by HITS authority score |
| `hubs_results.csv` | Articles ranked by HITS hub score |
| `outdegree_results.csv` | Articles ranked by number of outgoing links |
| `bert_classification_results.csv` | BERT classification results |
| `bert_clustering_results.csv` | BERT clustering results |

## How to Run the Web Presentation

### Option 1: Open Directly

Open the following file in your browser:

```text
index.html
```

### Option 2: Run with a Local Server

From the project folder, run:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

This option is recommended if your browser blocks local JavaScript or embedded file previews.

## How to Run the Notebooks

The notebooks are located in:

```text
assets/notebooks/
```

To run them, install the required Python packages first.

### Suggested Installation

```bash
pip install pandas numpy requests beautifulsoup4 matplotlib networkx nltk mlxtend scikit-learn transformers torch openpyxl jupyter
```

Then launch Jupyter Notebook:

```bash
jupyter notebook
```

Open:

```text
assets/notebooks/Task_1.ipynb
assets/notebooks/Task_2.ipynb
```

## Main Technologies Used

- HTML
- CSS
- JavaScript
- Python
- Jupyter Notebook
- Pandas
- BeautifulSoup
- Requests
- NetworkX
- Matplotlib
- NLTK
- MLxtend
- Scikit-learn
- PyTorch
- Hugging Face Transformers
- BERT

## Workflow Summary

```text
BBC News Pages
      ↓
Article URL Collection
      ↓
Article Scraping
      ↓
Data Cleaning and Feature Extraction
      ↓
Directed Link Graph Construction
      ↓
PageRank / HITS / Degree Analysis
      ↓
Text Preprocessing
      ↓
BERT Classification and Clustering
      ↓
CSV / XLSX Outputs
      ↓
Interactive Web Presentation
```

## Results Summary

The project produces two types of insights:

1. **Network-based insights**: Identify the most influential, authoritative, and highly connected articles within the BBC News link structure.
2. **Content-based insights**: Classify and cluster articles according to their textual meaning using BERT-based representations.

Together, these methods provide a broader understanding of both article connectivity and article content structure.

## Notes

- Some notebook cells may require internet access to scrape websites or download BERT model files.
- Running BERT training may take time and performs better with GPU support.
- The web presentation can be viewed without rerunning the notebooks because the outputs are already saved inside the project files.

## Course Information

**Course:** DSC 304 Practical Data Mining  
**Project:** News Website Link Analysis  
**Presented by:** Amr Yasser & Colleagues  
**Instructor:** Dr. Mohamed Attia

## License

This project is intended for educational and academic use.
