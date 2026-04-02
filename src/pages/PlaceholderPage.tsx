import { Construction } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

const PlaceholderPage = ({ title, description }: PlaceholderPageProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
      <div className="p-4 rounded-full bg-muted mb-4">
        <Construction className="w-8 h-8 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-bold text-foreground">{title}</h2>
      <p className="text-muted-foreground mt-2 text-center max-w-md">{description}</p>
    </div>
  );
};

export default PlaceholderPage;
