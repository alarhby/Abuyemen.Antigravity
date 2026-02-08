"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Search, Calendar, Landmark, ArrowRight, ChevronLeft, ChevronRight, Newspaper, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { API_URL } from "@/lib/api";
import { fixImageUrl } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

interface NewsItem {
  id: string;
  title: string;
  summary?: string;
  imageUrl?: string;
  url: string;
  publishedAt: string;
  source?: {
    name: string;
  };
}

export default function NewsItemsPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchItems = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_URL}/news?page=${page}&limit=21`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } catch (error) {
      console.error("Failed to fetch news", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [page]);

  const filteredItems = items.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.source?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      className="space-y-8"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight gradient-heading">خلاصة الأخبار</h1>
          <p className="text-muted-foreground mt-2 text-lg">متابعة أحدث المقالات والأخبار التي تم جمعها</p>
        </div>
        <div className="relative w-full md:w-80 group">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="بحث في الأخبار..." 
            className="h-12 pr-10 rounded-xl bg-background/50 border-border/50 focus:border-primary transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-[400px] rounded-2xl" />
              ))}
          </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
                {filteredItems.map((item) => (
                    <motion.div key={item.id} variants={itemVariants} layout>
                        <Card className="glass-card overflow-hidden group h-full flex flex-col hover:border-primary/30 transition-all border-none shadow-xl">
                            <div className="relative aspect-video w-full overflow-hidden">
                                {item.imageUrl ? (
                                    <img 
                                        src={fixImageUrl(item.imageUrl)} 
                                        alt={item.title} 
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                    />
                                ) : (
                                    <div className="w-full h-full bg-primary/5 flex items-center justify-center">
                                        <Newspaper className="w-12 h-12 text-primary/20" />
                                    </div>
                                )}
                                <div className="absolute top-4 right-4">
                                    <Badge className="emerald-gradient shadow-lg">
                                        {item.source?.name}
                                    </Badge>
                                </div>
                            </div>
                            <CardContent className="p-6 flex-1">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 font-medium">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(item.publishedAt).toLocaleDateString('ar-YE', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </div>
                                <h3 className="font-bold text-xl mb-3 line-clamp-2 leading-tight group-hover:text-primary transition-colors">{item.title}</h3>
                                <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">{item.summary}</p>
                            </CardContent>
                            <CardFooter className="p-6 pt-0 mt-auto">
                                <Button className="w-full rounded-xl emerald-gradient group/btn" asChild>
                                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2">
                                        اقرأ المزيد
                                        <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform rotate-180" />
                                    </a>
                                </Button>
                            </CardFooter>
                        </Card>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
      )}

      {filteredItems.length === 0 && !isLoading && (
          <div className="py-24 text-center">
              <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertCircle className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold">لا توجد أخبار</h3>
              <p className="text-muted-foreground">لم يتم العثور على أي مقالات تطابق بحثك</p>
          </div>
      )}
      
      <div className="mt-12 flex justify-center items-center gap-6">
        <Button 
          variant="outline"
          className="h-12 w-12 rounded-full border-border/50 bg-background/50"
          disabled={page === 1}
          onClick={() => {
              setPage(p => p - 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
        <div className="flex items-center justify-center h-12 px-6 rounded-full bg-primary/10 text-primary font-bold text-lg">
          صفحة {page}
        </div>
        <Button 
          variant="outline"
          className="h-12 w-12 rounded-full border-border/50 bg-background/50"
          onClick={() => {
              setPage(p => p + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
      </div>
    </motion.div>
  );
}
