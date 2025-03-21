import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

type TreeMapProps = {
  data: any[];
};

const TreeMap: React.FC<TreeMapProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear any existing content in the SVG

    const width = svgRef.current?.clientWidth || 500;
    const height = svgRef.current?.clientHeight || 500;

    // Process data to create total value per security
    const totalValueData = data.map((item) => ({
      symbol: new Date(item.date).toISOString().split('T')[0],
      value: item.totalVolume * item.avgPrice,
    }));

    // Set up the tree map
    const root = d3
      .hierarchy({ children: totalValueData })
      .sum((d: any) => d.value)
      .sort((a, b) => b.value! - a.value!);

    const treeMapLayout = d3
      .treemap()
      .size([width, height])
      .padding(1);

    // @ts-ignore
    treeMapLayout(root);

    // Draw the tree map
    svg
      .selectAll('rect')
      .data(root.leaves())
      .enter()
      .append('rect')
      .attr('x', (d: any) => d.x0)
      .attr('y', (d: any) => d.y0)
      .attr('width', (d: any) => d.x1 - d.x0)
      .attr('height', (d: any) => d.y1 - d.y0)
      .style('fill', '#69b3a2')
      .style('stroke', 'white')
      .style('stroke-width', 1);

    svg
      .selectAll('text')
      .data(root.leaves())
      .enter()
      .append('text')
      .attr('x', (d: any) => d.x0 + 5)
      .attr('y', (d: any) => d.y0 + 20)
      .text((d: any) => d.data.symbol)
      .style('font-size', '12px')
      .style('fill', 'white');
  }, [data]);

  return <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />;
};

export default TreeMap;
