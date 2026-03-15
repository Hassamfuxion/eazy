
import { getProductById, getProducts } from "@/lib/products";
import { notFound } from "next/navigation";
import { generateInstallmentPlans } from "@/lib/utils";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Suspense } from "react";
import { InstallmentPlanSelector } from "@/components/products/InstallmentPlanSelector";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({
    id: String(product.id),
  }));
}

export default async function ProductPage({ params }: any) {
  const product = await getProductById(Number(params.id));
  if (!product) notFound();

  const installments = await generateInstallmentPlans(product.price);

  const renderSpecifications = () => {
    if (!product.specifications) return null;

    let specs: [string, string][] = [];

    if (typeof product.specifications === "string") {
      try {
        const parsed = JSON.parse(product.specifications);
        specs = Object.entries(parsed);
      } catch {
        specs = product.specifications
          .split("\n")
          .map((line) => {
            const [key, ...rest] = line.split(":");
            const value = rest.join(":").trim();
            if (!key || !value) return null;
            return [key.trim(), value] as [string, string];
          })
          .filter((e): e is [string, string] => e !== null);
      }
    } else if (typeof product.specifications === "object") {
      specs = Object.entries(product.specifications);
    }

    if (specs.length === 0) return null;

    return (
      <Table>
        <TableBody>
          {specs.map(([key, value]) => (
            <TableRow key={key}>
              <TableCell className="font-semibold text-muted-foreground">
                {key}
              </TableCell>
              <TableCell>{value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <div className="container mx-auto">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div className="p-4 rounded-lg bg-card shadow-sm">
          <Image
            src={product.image}
            alt={product.name}
            width={600}
            height={600}
            className="w-full h-auto object-contain rounded-lg aspect-square"
          />
        </div>

        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="w-fit">
              {product.category}
            </Badge>
            {product.inStock ? (
              <Badge
                variant="default"
                className="bg-green-600 hover:bg-green-700"
              >
                In Stock
              </Badge>
            ) : (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
          </div>

          <h1 className="text-3xl lg:text-4xl font-headline font-bold mb-4">
            {product.name}
          </h1>

          <Accordion
            type="single"
            collapsible
            defaultValue="item-1"
            className="w-full mb-6"
          >
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-lg font-semibold">
                Description
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-muted-foreground leading-relaxed">
                  {product.description}
                </p>
              </AccordionContent>
            </AccordionItem>

            {product.specifications && (
              <AccordionItem value="item-2">
                <AccordionTrigger className="text-lg font-semibold">
                  Specifications
                </AccordionTrigger>
                <AccordionContent>{renderSpecifications()}</AccordionContent>
              </AccordionItem>
            )}
          </Accordion>

          <InstallmentPlanSelector
            product={product}
            installments={installments}
          />
        </div>
      </div>
      
    </div>
  );
}
