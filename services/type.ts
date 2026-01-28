
export interface DataInsight {
  title: string;
  summary: string;
  keyFindings: string[];
}

export interface DataError {
  column: string;
  errorType: string;
  resolution: string;
  count: number;
}

export interface ChartConfig {
  type: 'bar' | 'line' | 'pie' | 'scatter';
  title: string;
  xAxis: string;
  yAxis: string;
  description: string;
}

export interface ImprovementIdea {
  category: string;
  suggestion: string;
  impact: 'High' | 'Medium' | 'Low';
}

export interface AnalysisResult {
  overview: string;
  detailedInsights: DataInsight[];
  dataQuality: {
    totalRows: number;
    errorsFound: DataError[];
    cleaningActions: string[];
  };
  visualizations: ChartConfig[];
  futureRoadmap: ImprovementIdea[];
}

export interface CSVData {
  headers: string[];
  rows: any[];
}
