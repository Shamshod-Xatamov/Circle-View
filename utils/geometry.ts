export const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
    };
};

export const describeArc = (x: number, y: number, innerRadius: number, outerRadius: number, startAngle: number, endAngle: number): string => {
    // Prevent SVG errors if angles are identical or inverted
    if (Math.abs(startAngle - endAngle) < 0.01) return "";

    // Handle full circle case (clamp to just under 360 to keep arc valid)
    let effectiveEnd = endAngle;
    if (endAngle - startAngle >= 360) {
        effectiveEnd = startAngle + 359.999;
    }

    const start = polarToCartesian(x, y, outerRadius, effectiveEnd);
    const end = polarToCartesian(x, y, outerRadius, startAngle);
    const start2 = polarToCartesian(x, y, innerRadius, effectiveEnd);
    const end2 = polarToCartesian(x, y, innerRadius, startAngle);

    // Determine if the arc is > 180 degrees
    const largeArcFlag = effectiveEnd - startAngle <= 180 ? "0" : "1";

    return [
        "M", start.x, start.y,
        "A", outerRadius, outerRadius, 0, largeArcFlag, 0, end.x, end.y,
        "L", end2.x, end2.y,
        "A", innerRadius, innerRadius, 0, largeArcFlag, 1, start2.x, start2.y,
        "Z"
    ].join(" ");
};