import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

type LineBarChartProps = {
  data: any[];
};

const LineBarChart: React.FC<LineBarChartProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear any existing content in the SVG

    const width = svgRef.current?.clientWidth || 800;
    const height = svgRef.current?.clientHeight || 500;

    const margin = { top: 40, right: 20, bottom: 60, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const x = d3.scaleBand().range([0, innerWidth]).padding(0.1);
    const yLeft = d3.scaleLinear().range([innerHeight, 0]);
    const yRight = d3.scaleLinear().range([innerHeight, 0]);

    const line = d3
      .line<any>()
      // @ts-ignore
      .x((d) => x(d.date) + x.bandwidth() / 2)
      .y((d) => yRight(d.avgPrice));

    const svgContainer = svg
      .append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Format the date in the data
    data.forEach((d) => {
      d.date = new Date(d.date);
    });

    x.domain(data.map((d) => d.date));
    yLeft.domain([0, d3.max(data, (d) => d.totalVolume)]);
    yRight.domain([0, d3.max(data, (d) => d.avgPrice)]);

    // Add the bars for volume
    svgContainer
      .append('g')
      .selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      // @ts-ignore
      .attr('x', (d) => x(d.date))
      .attr('y', (d) => yLeft(d.totalVolume))
      .attr('width', x.bandwidth())
      .attr('height', (d) => innerHeight - yLeft(d.totalVolume))
      .style('fill', '#FF000090');

    // Add the line for average price
    svgContainer
      .append('g')
      .append('path')
      .data([data])
      .attr('class', 'line')
      .attr('d', line)
      .style('fill', 'none')
      .style('stroke', 'steelblue')
      .style('stroke-width', 4);

    // Add axes
    svgContainer
      .append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0, ${innerHeight})`)
      .style('color', 'green')
      .style('stroke-width', 2)
      // @ts-ignore
      .call(d3.axisBottom(x).tickFormat(d3.timeFormat('%b %d')));

    svgContainer.append("g")
      .attr("class", "y-axis-right")
      .attr("transform", `translate(${innerWidth} ,0)`)
      .call(d3.axisRight(yRight))
      .style('fill', 'none')
      .style('color', 'steelblue')
      .style('stroke-width', 2);

    svgContainer
      .append('g')
      .attr('class', 'y-axis-left')
      .call(d3.axisLeft(yLeft))
      .style('color', '#FF000090')
      .style('stroke-width', 2);
  }, [data]);

  return <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />;
};

export default LineBarChart;
