export type Memory = {
  id: string;
  title: string;
  category: string;
  date: string;
  lesson: string;
};

export type DecisionActivity = {
  id: string;
  decision: string;
  date: string;
  risk: "High" | "Medium" | "Low";
  action: "Analyzed" | "Reassessed";
};

export type BusinessOutcome = {
  id: string;
  decision: string;
  result: string;
  lesson: string;
  date: string;
};
