import React, { ReactNode } from 'react';
import handleViewport, { InjectedViewportProps } from 'react-in-viewport';

interface CustomProps {
  getNode: (ref: any, inViewport: boolean, enterCount: number) => React.ReactNode;
  onEnterViewport?: () => void;
  onLeaveViewport?: () => void;
  children?: ReactNode;
}

type ViewportWrapperProps = CustomProps & InjectedViewportProps;

const ViewportComponent = ({ getNode, inViewport, enterCount, forwardedRef, children }: ViewportWrapperProps) => {
  return  <>
  {getNode(forwardedRef, inViewport, enterCount)}
  {children}
</>;
};

const ViewportWrapper = handleViewport(ViewportComponent);

const ForwardedViewportWrapper = React.forwardRef((props: CustomProps, ref: any) => {
  return <ViewportWrapper {...props} forwardedRef={ref} />;
});

export default ForwardedViewportWrapper;
